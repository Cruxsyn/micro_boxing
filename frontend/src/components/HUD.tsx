import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { usePlayerStore } from '../stores/playerStore';
import { useGameStore } from '../stores/gameStore';
import { useNetworkStore } from '../stores/networkStore';

export const HUD: React.FC = () => {
  const { localPlayer, opponent } = usePlayerStore();
  const { status } = useGameStore();
  const { latency } = useNetworkStore();

  if (status !== 'playing' || !localPlayer || !opponent) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Local Player Health & Stamina */}
      <View style={styles.playerStats}>
        <Text style={styles.playerLabel}>YOU</Text>
        <View style={styles.barContainer}>
          <View style={[styles.healthBar, { width: `${localPlayer.health}%` }]} />
        </View>
        <Text style={styles.statText}>Health: {Math.round(localPlayer.health)}</Text>
        <View style={styles.barContainer}>
          <View style={[styles.staminaBar, { width: `${localPlayer.stamina}%` }]} />
        </View>
        <Text style={styles.statText}>Stamina: {Math.round(localPlayer.stamina)}</Text>
      </View>

      {/* Opponent Health & Stamina */}
      <View style={[styles.playerStats, styles.opponentStats]}>
        <Text style={styles.playerLabel}>OPPONENT</Text>
        <View style={styles.barContainer}>
          <View style={[styles.healthBar, styles.opponentBar, { width: `${opponent.health}%` }]} />
        </View>
        <Text style={styles.statText}>Health: {Math.round(opponent.health)}</Text>
        <View style={styles.barContainer}>
          <View style={[styles.staminaBar, styles.opponentBar, { width: `${opponent.stamina}%` }]} />
        </View>
        <Text style={styles.statText}>Stamina: {Math.round(opponent.stamina)}</Text>
      </View>

      {/* Latency indicator */}
      {latency !== null && (
        <View style={styles.latencyContainer}>
          <Text style={styles.latencyText}>
            {latency < 100 ? '🟢' : latency < 200 ? '🟡' : '🔴'} {latency}ms
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  playerStats: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 150,
  },
  opponentStats: {
    left: 'auto',
    right: 20,
  },
  playerLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  barContainer: {
    width: '100%',
    height: 20,
    backgroundColor: '#333333',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 5,
  },
  healthBar: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 10,
  },
  staminaBar: {
    height: '100%',
    backgroundColor: '#FFC107',
    borderRadius: 10,
  },
  opponentBar: {
    backgroundColor: '#F44336',
  },
  statText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginBottom: 5,
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  latencyContainer: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
  },
  latencyText: {
    color: '#FFFFFF',
    fontSize: 14,
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});


