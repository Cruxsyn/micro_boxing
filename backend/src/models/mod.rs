use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tokio::sync::Mutex;

/// Player representation in game state
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Player {
    pub id: String,
    pub health: f32,
    pub stamina: f32,
    pub position: Vec3,
    pub rotation: Vec3,
    pub is_blocking: bool,
    pub is_dodging: bool,
}

impl Player {
    pub fn new(id: String) -> Self {
        Self {
            id,
            health: 100.0,
            stamina: 100.0,
            position: Vec3::new(0.0, 0.0, 0.0),
            rotation: Vec3::new(0.0, 0.0, 0.0),
            is_blocking: false,
            is_dodging: false,
        }
    }

    pub fn take_damage(&mut self, damage: f32) {
        if !self.is_blocking {
            self.health = (self.health - damage).max(0.0);
        } else {
            // Block reduces damage by 70%
            self.health = (self.health - damage * 0.3).max(0.0);
        }
    }

    pub fn use_stamina(&mut self, amount: f32) {
        self.stamina = (self.stamina - amount).max(0.0);
    }

    pub fn regenerate_stamina(&mut self, amount: f32) {
        self.stamina = (self.stamina + amount).min(100.0);
    }

    pub fn is_knocked_out(&self) -> bool {
        self.health <= 0.0
    }
}

/// 3D Vector representation
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct Vec3 {
    pub x: f32,
    pub y: f32,
    pub z: f32,
}

impl Vec3 {
    pub fn new(x: f32, y: f32, z: f32) -> Self {
        Self { x, y, z }
    }
}

/// Game environment types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Environment {
    Car,
    PhoneBooth,
    Elevator,
    Fridge,
}

impl Environment {
    pub fn random() -> Self {
        use rand::Rng;
        let mut rng = rand::thread_rng();
        match rng.gen_range(0..4) {
            0 => Environment::Car,
            1 => Environment::PhoneBooth,
            2 => Environment::Elevator,
            _ => Environment::Fridge,
        }
    }
}

/// Game state for a match
#[derive(Debug, Clone)]
pub struct GameState {
    pub id: String,
    pub environment: Environment,
    pub players: Vec<Player>,
    pub started_at: Option<tokio::time::Instant>,
    pub winner: Option<String>,
}

impl GameState {
    pub fn new(environment: Environment, player1_id: String, player2_id: String) -> Self {
        Self {
            id: uuid::Uuid::new_v4().to_string(),
            environment,
            players: vec![
                Player::new(player1_id),
                Player::new(player2_id),
            ],
            started_at: None,
            winner: None,
        }
    }

    pub fn get_player(&self, player_id: &str) -> Option<&Player> {
        self.players.iter().find(|p| p.id == player_id)
    }

    pub fn get_player_mut(&mut self, player_id: &str) -> Option<&mut Player> {
        self.players.iter_mut().find(|p| p.id == player_id)
    }

    pub fn get_opponent(&self, player_id: &str) -> Option<&Player> {
        self.players.iter().find(|p| p.id != player_id)
    }

    pub fn get_opponent_mut(&mut self, player_id: &str) -> Option<&mut Player> {
        self.players.iter_mut().find(|p| p.id != player_id)
    }

    pub fn check_winner(&mut self) -> Option<String> {
        for player in &self.players {
            if player.is_knocked_out() {
                let winner = self.players.iter()
                    .find(|p| !p.is_knocked_out())
                    .map(|p| p.id.clone());
                self.winner = winner.clone();
                return winner;
            }
        }
        None
    }
}

/// Shared game state (thread-safe)
pub type SharedGameState = Arc<Mutex<GameState>>;

/// Client message types
#[derive(Debug, Deserialize)]
#[serde(tag = "type")]
pub enum ClientMessage {
    #[serde(rename = "join_queue")]
    JoinQueue,
    #[serde(rename = "action")]
    Action {
        action: ActionType,
    },
    #[serde(rename = "position")]
    Position {
        position: Vec3,
        rotation: Vec3,
    },
    #[serde(rename = "ping")]
    Ping,
}

/// Action types from client
#[derive(Debug, Clone, Deserialize)]
#[serde(tag = "action")]
pub enum ActionType {
    #[serde(rename = "punch_left")]
    PunchLeft,
    #[serde(rename = "punch_right")]
    PunchRight,
    #[serde(rename = "block")]
    Block { active: bool },
    #[serde(rename = "dodge")]
    Dodge { active: bool },
}

/// Server message types
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type")]
pub enum ServerMessage {
    #[serde(rename = "connected")]
    Connected { player_id: String },
    #[serde(rename = "match_found")]
    MatchFound {
        game_id: String,
        environment: String,
        opponent_id: String,
    },
    #[serde(rename = "game_state")]
    GameState {
        players: Vec<Player>,
        environment: String,
        winner: Option<String>,
    },
    #[serde(rename = "opponent_action")]
    OpponentAction {
        action: String,
    },
    #[serde(rename = "error")]
    Error { message: String },
    #[serde(rename = "pong")]
    Pong,
}

