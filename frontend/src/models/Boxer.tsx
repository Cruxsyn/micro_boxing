import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Sphere } from '@react-three/drei';
import * as THREE from 'three';

interface BoxerProps {
  position: [number, number, number];
  rotation: [number, number, number];
  isBlocking: boolean;
  isDodging: boolean;
  isLocal: boolean;
}

export const Boxer: React.FC<BoxerProps> = ({
  position,
  rotation,
  isBlocking,
  isDodging,
  isLocal,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const punchAnimationRef = useRef(0);

  // Animate blocking/dodging
  useFrame((state) => {
    if (!groupRef.current) return;

    if (isBlocking) {
      // Slight crouch animation for blocking
      groupRef.current.position.y = position[1] - 0.1;
    } else {
      groupRef.current.position.y = position[1];
    }

    if (isDodging) {
      // Side dodge animation
      const dodgeOffset = Math.sin(state.clock.elapsedTime * 10) * 0.2;
      groupRef.current.position.x = position[0] + dodgeOffset;
    } else {
      groupRef.current.position.x = position[0];
    }
  });

  const color = isLocal ? '#4a90e2' : '#e24a4a';

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
    >
      {/* Body */}
      <Box args={[0.4, 0.8, 0.3]} position={[0, 0.8, 0]}>
        <meshStandardMaterial color={color} />
      </Box>

      {/* Head */}
      <Sphere args={[0.25, 16, 16]} position={[0, 1.5, 0]}>
        <meshStandardMaterial color="#ffdbac" />
      </Sphere>

      {/* Left Arm */}
      <Box
        args={[0.15, 0.6, 0.15]}
        position={[-0.35, 0.8, 0]}
        rotation={isBlocking ? [0, 0, 0.5] : [0, 0, 0]}
      >
        <meshStandardMaterial color={color} />
      </Box>

      {/* Right Arm */}
      <Box
        args={[0.15, 0.6, 0.15]}
        position={[0.35, 0.8, 0]}
        rotation={isBlocking ? [0, 0, -0.5] : [0, 0, 0]}
      >
        <meshStandardMaterial color={color} />
      </Box>

      {/* Left Leg */}
      <Box args={[0.2, 0.7, 0.2]} position={[-0.15, 0.25, 0]}>
        <meshStandardMaterial color={color} />
      </Box>

      {/* Right Leg */}
      <Box args={[0.2, 0.7, 0.2]} position={[0.15, 0.25, 0]}>
        <meshStandardMaterial color={color} />
      </Box>
    </group>
  );
};


