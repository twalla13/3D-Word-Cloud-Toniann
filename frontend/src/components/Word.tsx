import { useState } from 'react';
import { Billboard, Text } from '@react-three/drei';
import type { WordWeight } from '../types';

// troika-three-text supports TTF/OTF/WOFF but not WOFF2
const FONT_URL = '/fonts/Inter.woff';

function weightToColor(weight: number, selected: boolean): string {
  if (selected) return '#ffd43b';
  // interpolate hue 215 (muted blue) → 195 (bright cyan) as weight rises
  const hue = 215 - 20 * weight;
  const sat = Math.round(35 + 45 * weight);
  const lit = Math.round(50 + 28 * weight);
  return `hsl(${hue}, ${sat}%, ${lit}%)`;
}

interface Props {
  word: WordWeight;
  position: [number, number, number];
  rank: number;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (w: WordWeight | null) => void;
}

export default function Word({ word, position, isSelected, isDimmed, onSelect }: Props) {
  const [hovered, setHovered] = useState(false);

  // pow(w, 0.75): perceptual scaling — linear feels too compressed at low weights
  const fontSize = 0.22 + (0.85 - 0.22) * Math.pow(word.weight, 0.75);
  const scale = isSelected ? 1.25 : hovered ? 1.12 : 1.0;
  const fillOpacity = isDimmed ? 0.25 : 1.0;
  const color = weightToColor(word.weight, isSelected);

  return (
    <Billboard position={position}>
      <Text
        font={FONT_URL}
        fontSize={fontSize}
        color={color}
        fillOpacity={fillOpacity}
        anchorX="center"
        anchorY="middle"
        scale={scale}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
        onClick={() => onSelect(isSelected ? null : word)}
      >
        {word.word}
      </Text>
    </Billboard>
  );
}
