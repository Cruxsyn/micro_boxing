import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useGameStore } from './src/stores/gameStore';
import { MenuScreen } from './src/components/MenuScreen';
import { GameScene } from './src/scenes/GameScene';
import { HUD } from './src/components/HUD';
import { GameControls } from './src/components/GameControls';

export default function App() {
  const { status } = useGameStore();

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar hidden />
      {status === 'playing' ? (
        <View style={styles.gameContainer}>
          <GameScene />
          <HUD />
          <GameControls />
        </View>
      ) : (
        <MenuScreen />
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  gameContainer: {
    flex: 1,
  },
});


