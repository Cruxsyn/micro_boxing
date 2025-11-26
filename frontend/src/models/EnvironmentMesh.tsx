import React from 'react';
import { Box, Plane } from '@react-three/drei';
import { Environment } from '../stores/gameStore';

interface EnvironmentMeshProps {
  environment: Environment;
}

export const EnvironmentMesh: React.FC<EnvironmentMeshProps> = ({ environment }) => {
  switch (environment) {
    case 'car':
      return <CarEnvironment />;
    case 'phone_booth':
      return <PhoneBoothEnvironment />;
    case 'elevator':
      return <ElevatorEnvironment />;
    case 'fridge':
      return <FridgeEnvironment />;
    default:
      return <DefaultEnvironment />;
  }
};

const CarEnvironment: React.FC = () => (
  <group>
    {/* Car interior walls */}
    <Box args={[0.1, 2, 4]} position={[-2, 1, 0]}>
      <meshStandardMaterial color="#333333" />
    </Box>
    <Box args={[0.1, 2, 4]} position={[2, 1, 0]}>
      <meshStandardMaterial color="#333333" />
    </Box>
    <Box args={[4, 2, 0.1]} position={[0, 1, -1]}>
      <meshStandardMaterial color="#333333" />
    </Box>
    <Box args={[4, 2, 0.1]} position={[0, 1, 1]}>
      <meshStandardMaterial color="#333333" />
    </Box>
    
    {/* Seats */}
    <Box args={[1.5, 0.3, 1]} position={[-1, 0.3, -0.5]}>
      <meshStandardMaterial color="#8B4513" />
    </Box>
    <Box args={[1.5, 0.3, 1]} position={[1, 0.3, -0.5]}>
      <meshStandardMaterial color="#8B4513" />
    </Box>
  </group>
);

const PhoneBoothEnvironment: React.FC = () => (
  <group>
    {/* Glass walls */}
    <Plane args={[2, 2]} position={[-1, 1, 0]} rotation={[0, Math.PI / 2, 0]}>
      <meshStandardMaterial color="#87CEEB" opacity={0.3} transparent />
    </Plane>
    <Plane args={[2, 2]} position={[1, 1, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <meshStandardMaterial color="#87CEEB" opacity={0.3} transparent />
    </Plane>
    <Plane args={[2, 2]} position={[0, 1, -1]} rotation={[0, 0, 0]}>
      <meshStandardMaterial color="#87CEEB" opacity={0.3} transparent />
    </Plane>
    <Plane args={[2, 2]} position={[0, 1, 1]} rotation={[0, Math.PI, 0]}>
      <meshStandardMaterial color="#87CEEB" opacity={0.3} transparent />
    </Plane>
    
    {/* Frame */}
    <Box args={[0.1, 2, 0.1]} position={[-1, 1, -1]}>
      <meshStandardMaterial color="#666666" />
    </Box>
    <Box args={[0.1, 2, 0.1]} position={[1, 1, -1]}>
      <meshStandardMaterial color="#666666" />
    </Box>
    <Box args={[0.1, 2, 0.1]} position={[-1, 1, 1]}>
      <meshStandardMaterial color="#666666" />
    </Box>
    <Box args={[0.1, 2, 0.1]} position={[1, 1, 1]}>
      <meshStandardMaterial color="#666666" />
    </Box>
  </group>
);

const ElevatorEnvironment: React.FC = () => (
  <group>
    {/* Walls */}
    <Box args={[0.1, 2.5, 3]} position={[-1.5, 1.25, 0]}>
      <meshStandardMaterial color="#CCCCCC" />
    </Box>
    <Box args={[0.1, 2.5, 3]} position={[1.5, 1.25, 0]}>
      <meshStandardMaterial color="#CCCCCC" />
    </Box>
    <Box args={[3, 2.5, 0.1]} position={[0, 1.25, -1.5]}>
      <meshStandardMaterial color="#CCCCCC" />
    </Box>
    <Box args={[3, 2.5, 0.1]} position={[0, 1.25, 1.5]}>
      <meshStandardMaterial color="#CCCCCC" />
    </Box>
    
    {/* Buttons panel */}
    <Box args={[0.5, 1, 0.1]} position={[1.2, 1, -1.4]}>
      <meshStandardMaterial color="#FFD700" />
    </Box>
  </group>
);

const FridgeEnvironment: React.FC = () => (
  <group>
    {/* Fridge walls */}
    <Box args={[0.1, 1.8, 1]} position={[-1, 0.9, 0]}>
      <meshStandardMaterial color="#FFFFFF" />
    </Box>
    <Box args={[0.1, 1.8, 1]} position={[1, 0.9, 0]}>
      <meshStandardMaterial color="#FFFFFF" />
    </Box>
    <Box args={[2, 1.8, 0.1]} position={[0, 0.9, -0.5]}>
      <meshStandardMaterial color="#FFFFFF" />
    </Box>
    <Box args={[2, 1.8, 0.1]} position={[0, 0.9, 0.5]}>
      <meshStandardMaterial color="#FFFFFF" />
    </Box>
    
    {/* Shelves */}
    <Box args={[1.8, 0.05, 0.8]} position={[0, 0.6, 0]}>
      <meshStandardMaterial color="#CCCCCC" />
    </Box>
    <Box args={[1.8, 0.05, 0.8]} position={[0, 1.2, 0]}>
      <meshStandardMaterial color="#CCCCCC" />
    </Box>
  </group>
);

const DefaultEnvironment: React.FC = () => (
  <group>
    <Box args={[4, 2, 4]} position={[0, 1, 0]}>
      <meshStandardMaterial color="#888888" wireframe />
    </Box>
  </group>
);


