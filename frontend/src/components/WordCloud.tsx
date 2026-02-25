import { Canvas } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { WordWeight } from '../types';
import CloudScene from './CloudScene';

interface Props {
  words: WordWeight[];
  selectedWord: WordWeight | null;
  onSelectWord: (w: WordWeight | null) => void;
  autoRotate: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

export default function WordCloud({ words, selectedWord, onSelectWord, autoRotate, controlsRef }: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 10], fov: 60 }}
      style={{ width: '100%', height: '100%' }}
    >
      <CloudScene
        words={words}
        selectedWord={selectedWord}
        onSelectWord={onSelectWord}
        autoRotate={autoRotate}
        controlsRef={controlsRef}
      />
    </Canvas>
  );
}
