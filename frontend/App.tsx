import React, { useEffect, useRef } from 'react';
import { StatusBar, StyleSheet, View, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useGameStore } from './src/stores/gameStore';
import { MenuScreen } from './src/components/MenuScreen';
import { GameScene } from './src/scenes/GameScene';
import { HUD } from './src/components/HUD';
import { GameControls } from './src/components/GameControls';
import { KeyboardInputHandler } from './src/utils/input';

export default function App() {
  const { status } = useGameStore();
  const keyboardHandlerRef = useRef<KeyboardInputHandler | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web' && status === 'playing') {
      keyboardHandlerRef.current = new KeyboardInputHandler();
      return () => {
        keyboardHandlerRef.current?.cleanup();
      };
    }
  }, [status]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar hidden />
      {status === 'playing' ? (
        <View style={styles.gameContainer}>
          <GameScene />
          <HUD />
          {Platform.OS !== 'web' && <GameControls />}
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


