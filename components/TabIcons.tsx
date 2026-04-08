import React from 'react';
import Svg, { Path, Circle, Rect, Line, G } from 'react-native-svg';

interface IconProps {
  color: string;
  size: number;
  filled?: boolean;
}

export function NotesIcon({ color, size, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Document body */}
      <Path
        d="M6 2C4.9 2 4 2.9 4 4v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6H6z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Folded corner */}
      <Path
        d="M14 2v6h6"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Lines */}
      <Line x1="8" y1="13" x2="16" y2="13" stroke={filled ? 'white' : color} strokeWidth="1.8" strokeLinecap="round" />
      <Line x1="8" y1="17" x2="13" y2="17" stroke={filled ? 'white' : color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

export function SearchIcon({ color, size, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Circle */}
      <Circle
        cx="10.5"
        cy="10.5"
        r="6.5"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.8"
      />
      {/* Handle */}
      <Line
        x1="15.5"
        y1="15.5"
        x2="21"
        y2="21"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Inner highlight */}
      {filled && (
        <Circle cx="10.5" cy="10.5" r="3.5" fill="white" opacity={0.3} />
      )}
      {!filled && (
        <G>
          <Line x1="8.5" y1="8.5" x2="8.5" y2="12.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity={0.5} />
        </G>
      )}
    </Svg>
  );
}

export function FoldersIcon({ color, size, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Back folder */}
      <Path
        d="M3 9C3 7.9 3.9 7 5 7h5l2 2h9c1.1 0 2 .9 2 2v8c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V9z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
        opacity={filled ? 0.5 : 0.6}
      />
      {/* Front folder */}
      <Path
        d="M2 10C2 8.9 2.9 8 4 8h5l2 2h9c1.1 0 2 .9 2 2v7c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V10z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function TagsIcon({ color, size, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Tag shape */}
      <Path
        d="M12.5 2H7C5.9 2 5 2.9 5 4v5.5c0 .5.2 1 .6 1.4l9 9c.8.8 2 .8 2.8 0l5-5c.8-.8.8-2 0-2.8l-9-9c-.4-.4-.9-.6-1.4-.6z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Dot */}
      <Circle
        cx="8.5"
        cy="7.5"
        r="1.5"
        fill={filled ? 'white' : color}
      />
    </Svg>
  );
}
