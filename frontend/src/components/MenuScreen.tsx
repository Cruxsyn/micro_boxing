import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useGameStore } from '../stores/gameStore';
import { useNetworkStore } from '../stores/networkStore';
import { getWebSocketClient } from '../network/websocketClient';

const WS_URL = process.env.WS_URL || 'ws://localhost:3000/ws';

export const MenuScreen: React.FC = () => {
  const { status, winner, reset } = useGameStore();
  const { isConnected, connectionError } = useNetworkStore();

  useEffect(() => {
    // Initialize WebSocket connection
    const client = getWebSocketClient(WS_URL);
    client.connect().catch((err) => {
      console.error('Failed to connect:', err);
    });

    return () => {
      client.disconnect();
    };
  }, []);

  const handleQuickPlay = () => {
    const client = getWebSocketClient();
    client.joinQueue();
  };

  const handlePractice = () => {
    // TODO: Implement practice mode vs AI
    console.log('Practice mode not yet implemented');
  };

  const handleRematch = () => {
    reset();
    handleQuickPlay();
  };

  if (status === 'matchmaking') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>MicroBrawl</Text>
        <ActivityIndicator size="large" color="#4a90e2" />
        <Text style={styles.subtitle}>Finding opponent...</Text>
      </View>
    );
  }

  if (status === 'finished') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>MicroBrawl</Text>
        <Text style={styles.resultText}>
          {winner ? 'You Won! 🎉' : 'You Lost 😢'}
        </Text>
        <TouchableOpacity style={styles.button} onPress={handleRematch}>
          <Text style={styles.buttonText}>Rematch</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={reset}>
          <Text style={styles.buttonText}>Main Menu</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MicroBrawl</Text>
      <Text style={styles.subtitle}>3D Micro Boxing</Text>

      {!isConnected && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {connectionError || 'Connecting to server...'}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.button, !isConnected && styles.buttonDisabled]}
        onPress={handleQuickPlay}
        disabled={!isConnected}
      >
        <Text style={styles.buttonText}>Quick Play</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.secondaryButton]}
        onPress={handlePractice}
      >
        <Text style={styles.buttonText}>Practice (AI)</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#CCCCCC',
    marginBottom: 40,
  },
  button: {
    width: '100%',
    maxWidth: 300,
    padding: 20,
    backgroundColor: '#4a90e2',
    borderRadius: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#666666',
    opacity: 0.5,
  },
  secondaryButton: {
    backgroundColor: '#666666',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorContainer: {
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#F44336',
    borderRadius: 5,
  },
  errorText: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
  resultText: {
    fontSize: 32,
    color: '#FFFFFF',
    marginBottom: 30,
    fontWeight: 'bold',
  },
});


