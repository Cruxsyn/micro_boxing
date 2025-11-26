import React, { useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Box } from '@react-three/drei';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { Boxer } from '../models/Boxer';
import { EnvironmentMesh } from '../models/EnvironmentMesh';
import * as THREE from 'three';

export const GameScene: React.FC = () => {
  const { environment } = useGameStore();
  const { localPlayer, opponent } = usePlayerStore();

  if (!environment) {
    return null;
  }

  return (
    <Canvas
      gl={{ antialias: true, alpha: false }}
      dpr={[1, 2]}
      style={{ width: '100%', height: '100%' }}
    >
      <PerspectiveCamera makeDefault position={[0, 3, 5]} fov={75} />
      
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-5, 5, -5]} intensity={0.5} />

      {/* Environment */}
      <EnvironmentMesh environment={environment} />

      {/* Players */}
      {localPlayer && (
        <Boxer
          position={[
            localPlayer.position.x,
            localPlayer.position.y,
            localPlayer.position.z,
          ]}
          rotation={[
            localPlayer.rotation.x,
            localPlayer.rotation.y,
            localPlayer.rotation.z,
          ]}
          isBlocking={localPlayer.isBlocking}
          isDodging={localPlayer.isDodging}
          isLocal={true}
        />
      )}

      {opponent && (
        <Boxer
          position={[
            opponent.position.x,
            opponent.position.y,
            opponent.position.z,
          ]}
          rotation={[
            opponent.rotation.x,
            opponent.rotation.y,
            opponent.rotation.z,
          ]}
          isBlocking={opponent.isBlocking}
          isDodging={opponent.isDodging}
          isLocal={false}
        />
      )}

      {/* Floor */}
      <Box args={[10, 0.1, 10]} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#666666" />
      </Box>
    </Canvas>
  );
};


