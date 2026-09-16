import React, { useRef } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { Circle, Line, Rect, Svg, Text as SvgText } from 'react-native-svg';

import { formatMeters, type Point } from '@/domain/sketch';
import type { DimensionLine } from '@/domain/types';

import { colors, radius } from '../theme';

const MARK_RADIUS = 7;
const STROKE_WIDTH = 3;
const FONT_SIZE = 15;
const PENDING_COLOR = colors.action;
const LINE_COLOR = colors.primary;

export interface DimensionCanvasProps {
  /** URI de la imagen base: una foto de la incidencia o la hoja en blanco. */
  imageUri: string;
  /** Relación ancho/alto de la imagen, para que el lienzo no se deforme. */
  aspectRatio: number;
  lines: DimensionLine[];
  /** Primer punto ya tocado, a la espera del segundo. */
  pendingPoint: Point | null;
  /** Se llama con el punto tocado, en fracción (0 a 1) del lienzo mostrado. */
  onTap: (point: Point) => void;
  testID?: string;
}

/** Ancho aproximado, en unidades del lienzo, de la etiqueta de una medida. */
function labelWidth(text: string): number {
  return text.length * FONT_SIZE * 0.56 + FONT_SIZE * 0.7;
}

function DimensionMark({ line }: { line: DimensionLine }) {
  const midX = (line.x1 + line.x2) / 2;
  const midY = (line.y1 + line.y2) / 2;
  const label = formatMeters(line.meters);
  const width = labelWidth(label);
  const height = FONT_SIZE * 1.6;

  return (
    <>
      <Line
        x1={`${line.x1 * 100}%`}
        y1={`${line.y1 * 100}%`}
        x2={`${line.x2 * 100}%`}
        y2={`${line.y2 * 100}%`}
        stroke={LINE_COLOR}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
      />
      <Circle cx={`${line.x1 * 100}%`} cy={`${line.y1 * 100}%`} r={MARK_RADIUS * 0.6} fill={LINE_COLOR} />
      <Circle cx={`${line.x2 * 100}%`} cy={`${line.y2 * 100}%`} r={MARK_RADIUS * 0.6} fill={LINE_COLOR} />
      <Rect
        x={`${midX * 100}%`}
        y={`${midY * 100}%`}
        width={width}
        height={height}
        transform={`translate(${-width / 2}, ${-height / 2})`}
        rx={height * 0.2}
        fill={colors.surface}
        stroke={LINE_COLOR}
        strokeWidth={1}
      />
      <SvgText
        x={`${midX * 100}%`}
        y={`${midY * 100}%`}
        transform={`translate(0, ${FONT_SIZE * 0.35})`}
        fontSize={FONT_SIZE}
        fontWeight="600"
        fill={LINE_COLOR}
        textAnchor="middle">
        {label}
      </SvgText>
    </>
  );
}

/**
 * Imagen con las medidas dibujadas encima y el punto pendiente, si lo hay.
 * No sabe nada de guardar ni de editar: solo dibuja y avisa de los toques.
 */
export function DimensionCanvas({
  imageUri,
  aspectRatio,
  lines,
  pendingPoint,
  onTap,
  testID,
}: DimensionCanvasProps) {
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const containerRef = useRef<View>(null);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const handlePress = (event: GestureResponderEvent) => {
    if (size.width === 0 || size.height === 0) return;

    // En nativo (iOS/Android) el evento trae locationX/Y ya relativos al
    // lienzo. En React Native Web ese cálculo no existe: el nativeEvent es
    // el MouseEvent del navegador tal cual, así que hay que restar la
    // posición real del lienzo (clientX/Y menos su rectángulo) a mano.
    const ne = event.nativeEvent as unknown as {
      locationX?: number;
      locationY?: number;
      clientX?: number;
      clientY?: number;
    };

    let x: number;
    let y: number;

    if (typeof ne.locationX === 'number' && typeof ne.locationY === 'number') {
      x = ne.locationX / size.width;
      y = ne.locationY / size.height;
    } else {
      const node = containerRef.current as unknown as { getBoundingClientRect?: () => DOMRect } | null;
      const rect = node?.getBoundingClientRect?.();
      if (!rect || rect.width === 0 || rect.height === 0 || typeof ne.clientX !== 'number' || typeof ne.clientY !== 'number') {
        return;
      }
      x = (ne.clientX - rect.left) / rect.width;
      y = (ne.clientY - rect.top) / rect.height;
    }

    onTap({ x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) });
  };

  return (
    <Pressable
      ref={containerRef}
      testID={testID}
      onPress={handlePress}
      onLayout={handleLayout}
      accessibilityRole="none"
      accessibilityLabel="Lienzo del croquis. Toca dos puntos para añadir una medida."
      style={[styles.container, { aspectRatio }]}>
      <Image
        source={{ uri: imageUri }}
        style={StyleSheet.absoluteFill}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        {lines.map((line) => (
          <DimensionMark key={line.id} line={line} />
        ))}
        {pendingPoint ? (
          <Circle
            cx={`${pendingPoint.x * 100}%`}
            cy={`${pendingPoint.y * 100}%`}
            r={MARK_RADIUS}
            fill={PENDING_COLOR}
          />
        ) : null}
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
