import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { handlePunch, handleBlock, handleDodge, handleMovement } from '../utils/input';

export const GameControls: React.FC = () => {
  const [isBlocking, setIsBlocking] = useState(false);
  const joystickX = useSharedValue(0);
  const joystickY = useSharedValue(0);

  // Joystick gesture
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      const maxDistance = 50;
      const distance = Math.sqrt(e.translationX ** 2 + e.translationY ** 2);
      
      if (distance <= maxDistance) {
        joystickX.value = e.translationX;
        joystickY.value = e.translationY;
      } else {
        const angle = Math.atan2(e.translationY, e.translationX);
        joystickX.value = Math.cos(angle) * maxDistance;
        joystickY.value = Math.sin(angle) * maxDistance;
      }

      // Send movement
      handleMovement(e.translationX / maxDistance, -e.translationY / maxDistance);
    })
    .onEnd(() => {
      joystickX.value = withSpring(0);
      joystickY.value = withSpring(0);
    });

  const joystickStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: joystickX.value },
      { translateY: joystickY.value },
    ],
  }));

  return (
    <View style={styles.container}>
      {/* Left side - Joystick */}
      <View style={styles.leftSide}>
        <GestureDetector gesture={panGesture}>
          <View style={styles.joystickContainer}>
            <View style={styles.joystickBase} />
            <Animated.View style={[styles.joystickHandle, joystickStyle]} />
          </View>
        </GestureDetector>
      </View>

      {/* Right side - Action buttons */}
      <View style={styles.rightSide}>
        <TouchableOpacity
          style={[styles.actionButton, styles.punchButton]}
          onPress={() => handlePunch('left')}
        >
          <Text style={styles.buttonText}>👊 L</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.punchButton]}
          onPress={() => handlePunch('right')}
        >
          <Text style={styles.buttonText}>👊 R</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.blockButton,
            isBlocking && styles.activeButton,
          ]}
          onPressIn={() => {
            setIsBlocking(true);
            handleBlock(true);
          }}
          onPressOut={() => {
            setIsBlocking(false);
            handleBlock(false);
          }}
        >
          <Text style={styles.buttonText}>🛡️</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.dodgeButton]}
          onPressIn={() => handleDodge(true)}
          onPressOut={() => handleDodge(false)}
        >
          <Text style={styles.buttonText}>💨</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  leftSide: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joystickContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joystickBase: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  joystickHandle: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  rightSide: {
    flexDirection: 'column',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    width: 100,
  },
  actionButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  punchButton: {
    backgroundColor: 'rgba(244, 67, 54, 0.7)',
  },
  blockButton: {
    backgroundColor: 'rgba(33, 150, 243, 0.7)',
  },
  dodgeButton: {
    backgroundColor: 'rgba(76, 175, 80, 0.7)',
  },
  activeButton: {
    backgroundColor: 'rgba(33, 150, 243, 1)',
    transform: [{ scale: 1.1 }],
  },
  buttonText: {
    fontSize: 20,
  },
});


