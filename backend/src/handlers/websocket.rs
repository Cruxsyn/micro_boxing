use crate::handlers::matchmaking::MatchmakingQueue;
use crate::models::{
    ActionType, ClientMessage, ServerMessage, Vec3,
};
use axum::extract::ws::{Message, WebSocket};
use axum::extract::{State, WebSocketUpgrade};
use axum::response::Response;
use futures_util::{SinkExt, StreamExt};
use std::sync::Arc;
use tokio::sync::broadcast;
use tracing::{error, info};
use uuid::Uuid;

/// Shared application state
#[derive(Clone)]
pub struct AppState {
    pub matchmaking: Arc<MatchmakingQueue>,
    pub broadcast_tx: broadcast::Sender<(String, ServerMessage)>, // (player_id, message)
}

impl AppState {
    pub fn new() -> Self {
        let (tx, _) = broadcast::channel(1000);
        Self {
            matchmaking: Arc::new(MatchmakingQueue::new()),
            broadcast_tx: tx,
        }
    }
}

/// WebSocket upgrade handler
pub async fn websocket_handler(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
) -> Response {
    ws.on_upgrade(|socket| handle_socket(socket, state))
}

/// Handle individual WebSocket connection
async fn handle_socket(socket: WebSocket, state: AppState) {
    let player_id = Uuid::new_v4().to_string();
    info!("New WebSocket connection: {}", player_id);

    let (mut sender, mut receiver) = socket.split();
    let mut broadcast_rx = state.broadcast_tx.subscribe();

    // Send connection confirmation
    let connect_msg = ServerMessage::Connected {
        player_id: player_id.clone(),
    };
    if let Ok(json) = serde_json::to_string(&connect_msg) {
        let _ = sender.send(Message::Text(json)).await;
    }

    // Spawn task to handle incoming messages
    let player_id_clone = player_id.clone();
    let state_clone = state.clone();
    let mut send_task = tokio::spawn(async move {
        while let Some(msg) = receiver.next().await {
            if let Ok(Message::Text(text)) = msg {
                if let Err(e) = handle_client_message(
                    &text,
                    &player_id_clone,
                    &state_clone,
                ).await {
                    error!("Error handling message: {}", e);
                }
            } else if let Ok(Message::Close(_)) = msg {
                break;
            }
        }
    });

    // Spawn task to send broadcast messages
    let player_id_for_recv = player_id.clone();
    let mut recv_task = tokio::spawn(async move {
        while let Ok((target_id, msg)) = broadcast_rx.recv().await {
            if target_id == player_id_for_recv {
                if let Ok(json) = serde_json::to_string(&msg) {
                    if sender.send(Message::Text(json)).await.is_err() {
                        break;
                    }
                }
            }
        }
    });

    // Wait for either task to complete
    let player_id_for_cleanup = player_id.clone();
    let state_for_cleanup = state.clone();
    tokio::select! {
        _ = (&mut send_task) => {
            recv_task.abort();
        }
        _ = (&mut recv_task) => {
            send_task.abort();
        }
    }

    // Cleanup
    state_for_cleanup.matchmaking.remove_from_queue(&player_id_for_cleanup).await;
    info!("WebSocket disconnected: {}", player_id_for_cleanup);
}

/// Handle incoming client message
async fn handle_client_message(
    text: &str,
    player_id: &str,
    state: &AppState,
) -> Result<(), Box<dyn std::error::Error>> {
    let msg: ClientMessage = serde_json::from_str(text)?;

    match msg {
        ClientMessage::JoinQueue => {
            info!("Player {} joined matchmaking queue", player_id);
            let player_id_clone = player_id.to_string();
            if let Some(game_id) = state.matchmaking.join_queue(player_id_clone.clone()).await {
                // Match found - notify both players
                let game = state.matchmaking.get_game(player_id).await
                    .ok_or("Game not found")?;
                let game_state = game.lock().await;
                let opponent_id = game_state.players.iter()
                    .find(|p| p.id != player_id)
                    .map(|p| p.id.clone())
                    .ok_or("Opponent not found")?;

                let env_str = match game_state.environment {
                    crate::models::Environment::Car => "car",
                    crate::models::Environment::PhoneBooth => "phone_booth",
                    crate::models::Environment::Elevator => "elevator",
                    crate::models::Environment::Fridge => "fridge",
                };

                // Notify both players
                let match_msg1 = ServerMessage::MatchFound {
                    game_id: game_id.clone(),
                    environment: env_str.to_string(),
                    opponent_id: opponent_id.clone(),
                };
                let match_msg2 = ServerMessage::MatchFound {
                    game_id: game_id.clone(),
                    environment: env_str.to_string(),
                    opponent_id: opponent_id.clone(),
                };
                state.broadcast_tx.send((player_id.to_string(), match_msg1))?;
                state.broadcast_tx.send((opponent_id, match_msg2))?;
            }
        }
        ClientMessage::Action { action } => {
            if let Some(game) = state.matchmaking.get_game(player_id).await {
                let mut game_state = game.lock().await;
                
                // Find player and opponent indices
                let player_idx = game_state.players.iter()
                    .position(|p| p.id == player_id);
                let opponent_idx = game_state.players.iter()
                    .position(|p| p.id != player_id);
                
                if let (Some(p_idx), Some(o_idx)) = (player_idx, opponent_idx) {
                    // Process action - use split_at_mut to get mutable references to both
                    let (left, right) = game_state.players.split_at_mut(p_idx.max(o_idx));
                    let (player, opponent) = if p_idx < o_idx {
                        (&mut left[p_idx], &mut right[0])
                    } else {
                        (&mut right[0], &mut left[o_idx])
                    };
                    
                    // Process action
                    match &action {
                        ActionType::PunchLeft | ActionType::PunchRight => {
                            if player.stamina >= 10.0 {
                                player.use_stamina(10.0);
                                
                                // Check if punch hits opponent
                                let distance = calculate_distance(&player.position, &opponent.position);
                                if distance < 2.0 && !opponent.is_dodging {
                                    opponent.take_damage(15.0);
                                }
                            }
                        }
                        ActionType::Block { active } => {
                            player.is_blocking = *active;
                        }
                        ActionType::Dodge { active } => {
                            if *active && player.stamina >= 5.0 {
                                player.use_stamina(5.0);
                                player.is_dodging = true;
                            } else {
                                player.is_dodging = false;
                            }
                        }
                    }
                }

                // Regenerate stamina for all players
                for player in &mut game_state.players {
                    player.regenerate_stamina(0.5);
                }

                // Check for winner
                game_state.check_winner();

                // Broadcast updated state
                let env_str = match game_state.environment {
                    crate::models::Environment::Car => "car".to_string(),
                    crate::models::Environment::PhoneBooth => "phone_booth".to_string(),
                    crate::models::Environment::Elevator => "elevator".to_string(),
                    crate::models::Environment::Fridge => "fridge".to_string(),
                };
                let state_msg = ServerMessage::GameState {
                    players: game_state.players.clone(),
                    environment: env_str,
                    winner: game_state.winner.clone(),
                };

                // Send to both players
                for player in &game_state.players {
                    let player_id = player.id.clone();
                    let msg = state_msg.clone();
                    let _ = state.broadcast_tx.send((player_id, msg));
                }
            }
        }
        ClientMessage::Position { position, rotation } => {
            if let Some(game) = state.matchmaking.get_game(player_id).await {
                let mut game_state = game.lock().await;
                if let Some(player) = game_state.get_player_mut(player_id) {
                    player.position = position;
                    player.rotation = rotation;
                }
            }
        }
        ClientMessage::Ping => {
            let pong = ServerMessage::Pong;
            state.broadcast_tx.send((player_id.to_string(), pong))?;
        }
    }

    Ok(())
}

/// Process player action and update game state
fn process_action(
    action: &ActionType,
    player: &mut crate::models::Player,
    game_state: &mut crate::models::GameState,
    player_id: &str,
) {
    match action {
        ActionType::PunchLeft | ActionType::PunchRight => {
            if player.stamina >= 10.0 {
                player.use_stamina(10.0);
                
                // Check if punch hits opponent
                if let Some(opponent) = game_state.get_opponent_mut(player_id) {
                    // Simple distance check (in real game, use proper collision detection)
                    let distance = calculate_distance(&player.position, &opponent.position);
                    if distance < 2.0 && !opponent.is_dodging {
                        opponent.take_damage(15.0);
                    }
                }
            }
        }
        ActionType::Block { active } => {
            player.is_blocking = *active;
        }
        ActionType::Dodge { active } => {
            if *active && player.stamina >= 5.0 {
                player.use_stamina(5.0);
                player.is_dodging = true;
            } else {
                player.is_dodging = false;
            }
        }
    }

    // Regenerate stamina
    player.regenerate_stamina(0.5);

    // Check for winner
    game_state.check_winner();
}

/// Calculate distance between two positions
fn calculate_distance(pos1: &Vec3, pos2: &Vec3) -> f32 {
    let dx = pos1.x - pos2.x;
    let dy = pos1.y - pos2.y;
    let dz = pos1.z - pos2.z;
    (dx * dx + dy * dy + dz * dz).sqrt()
}

