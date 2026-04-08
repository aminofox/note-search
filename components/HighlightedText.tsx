import React from 'react';
import { Text } from 'react-native';
import { useTheme } from 'react-native-paper';
import { HighlightRange } from '../lib/types';

interface Props {
  text: string;
  ranges: HighlightRange[];
  highlightColor?: string;
  numberOfLines?: number;
}

export function HighlightedText({ text, ranges, highlightColor, numberOfLines }: Props) {
  const theme = useTheme();
  const bgColor = highlightColor ?? theme.colors.primaryContainer;

  if (ranges.length === 0) {
    return (
      <Text numberOfLines={numberOfLines} style={{ color: theme.colors.onSurface, fontSize: 14, lineHeight: 20 }}>
        {text}
      </Text>
    );
  }

  // Merge overlapping ranges
  const merged: HighlightRange[] = [];
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
    } else {
      merged.push({ ...range });
    }
  }

  const parts: React.ReactNode[] = [];
  let lastEnd = 0;

  for (let i = 0; i < merged.length; i++) {
    const { start, end } = merged[i];
    if (start > lastEnd) {
      parts.push(
        <Text key={`t-${i}`} style={{ color: theme.colors.onSurface }}>
          {text.slice(lastEnd, start)}
        </Text>
      );
    }
    parts.push(
      <Text key={`h-${i}`} style={{ backgroundColor: bgColor, color: theme.colors.onSurface, fontWeight: '600' }}>
        {text.slice(start, end)}
      </Text>
    );
    lastEnd = end;
  }

  if (lastEnd < text.length) {
    parts.push(
      <Text key="rest" style={{ color: theme.colors.onSurface }}>
        {text.slice(lastEnd)}
      </Text>
    );
  }

  return (
    <Text numberOfLines={numberOfLines} style={{ fontSize: 14, lineHeight: 20 }}>
      {parts}
    </Text>
  );
}
