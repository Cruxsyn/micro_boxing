use crate::models::{GameState, SharedGameState, Environment};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;

/// Matchmaking queue manager
pub struct MatchmakingQueue {
    queue: Arc<Mutex<Vec<String>>>, // Player IDs waiting for match
    games: Arc<Mutex<HashMap<String, SharedGameState>>>, // Active games by game_id
    player_to_game: Arc<Mutex<HashMap<String, String>>>, // Player ID -> Game ID mapping
}

impl MatchmakingQueue {
    pub fn new() -> Self {
        Self {
            queue: Arc::new(Mutex::new(Vec::new())),
            games: Arc::new(Mutex::new(HashMap::new())),
            player_to_game: Arc::new(Mutex::new(HashMap::new())),
        }
    }

    /// Add player to matchmaking queue, returns game_id if match found
    pub async fn join_queue(&self, player_id: String) -> Option<String> {
        let mut queue = self.queue.lock().await;
        
        if queue.is_empty() {
            queue.push(player_id);
            None
        } else {
            // Match found!
            let opponent_id = queue.remove(0);
            let environment = Environment::random();
            let game_state = GameState::new(environment, player_id.clone(), opponent_id.clone());
            let game_id = game_state.id.clone();
            let shared_state = Arc::new(Mutex::new(game_state));
            
            // Store game
            let mut games = self.games.lock().await;
            games.insert(game_id.clone(), shared_state.clone());
            
            // Map players to game
            let mut player_map = self.player_to_game.lock().await;
            player_map.insert(player_id, game_id.clone());
            player_map.insert(opponent_id, game_id.clone());
            
            Some(game_id)
        }
    }

    /// Get game state for a player
    pub async fn get_game(&self, player_id: &str) -> Option<SharedGameState> {
        let player_map = self.player_to_game.lock().await;
        if let Some(game_id) = player_map.get(player_id) {
            let games = self.games.lock().await;
            games.get(game_id).cloned()
        } else {
            None
        }
    }

    /// Remove player from queue (if they disconnect before match)
    pub async fn remove_from_queue(&self, player_id: &str) {
        let mut queue = self.queue.lock().await;
        queue.retain(|id| id != player_id);
    }

    /// Clean up game when match ends
    pub async fn remove_game(&self, game_id: &str) {
        let mut games = self.games.lock().await;
        games.remove(game_id);
        
        // Remove player mappings
        let mut player_map = self.player_to_game.lock().await;
        player_map.retain(|_, gid| gid != game_id);
    }

    /// Get opponent ID for a player
    pub async fn get_opponent_id(&self, player_id: &str) -> Option<String> {
        if let Some(game) = self.get_game(player_id).await {
            let state = game.lock().await;
            state.players.iter()
                .find(|p| p.id != player_id)
                .map(|p| p.id.clone())
        } else {
            None
        }
    }
}

impl Default for MatchmakingQueue {
    fn default() -> Self {
        Self::new()
    }
}

