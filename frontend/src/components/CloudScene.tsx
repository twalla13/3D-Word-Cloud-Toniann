import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { WordWeight } from '../types';
import Word from './Word';

// Golden angle ensures even distribution across the sphere surface.
// Weight offset makes high-weight words sit slightly further out so they pop.
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SPHERE_RADIUS = 4.0;

function spherePositions(words: WordWeight[]): [number, number, number][] {
  const N = words.length;
  return words.map((w, i) => {
    const t = N > 1 ? i / (N - 1) : 0.5;
    const y = 1 - 2 * t;
    const r = Math.sqrt(1 - y * y);
    const theta = GOLDEN_ANGLE * i;
    const offset = 0.15 + 0.65 * w.weight; // already clamped in App
    const R = SPHERE_RADIUS + offset;
    return [Math.cos(theta) * r * R, y * R, Math.sin(theta) * r * R];
  });
}

interface Props {
  words: WordWeight[];
  selectedWord: WordWeight | null;
  onSelectWord: (w: WordWeight | null) => void;
  autoRotate: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

export default function CloudScene({ words, selectedWord, onSelectWord, autoRotate, controlsRef }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const positions = spherePositions(words);
  const hasSelection = selectedWord !== null;

  useFrame((state, delta) => {
    if (!autoRotate || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.12;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.08;
  });

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight intensity={0.7} position={[5, 5, 5]} />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
      />
      <group ref={groupRef}>
        {words.map((w, i) => (
          <Word
            key={w.word}
            word={w}
            position={positions[i]}
            rank={i + 1}
            isSelected={selectedWord?.word === w.word}
            isDimmed={hasSelection && selectedWord?.word !== w.word}
            onSelect={onSelectWord}
          />
        ))}
      </group>
    </>
  );
}
