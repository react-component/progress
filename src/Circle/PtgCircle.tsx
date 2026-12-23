import * as React from 'react';
import type { ProgressProps } from '..';
import type { StrokeColorObject } from '../interface';
import { clsx } from 'clsx';

interface BlockProps {
  bg: string;
}

const Block: React.FC<React.PropsWithChildren<BlockProps>> = ({ bg, children }) => (
  <div style={{ width: '100%', height: '100%', background: bg }}>{children}</div>
);

export interface ColorGradientProps {
  prefixCls: string;
  className?: string;
  gradientId: string;
  style: React.CSSProperties;
  ptg: number;
  radius: number;
  strokeLinecap: ProgressProps['strokeLinecap'];
  strokeWidth: ProgressProps['strokeWidth'];
  size: number;
  color: string | StrokeColorObject;
  gapDegree: number;
}

const PtgCircle = React.forwardRef<SVGCircleElement, ColorGradientProps>((props, ref) => {
  const {
    prefixCls,
    color,
    gradientId,
    radius,
    className,
    style: circleStyleForStack,
    ptg,
    strokeLinecap,
    strokeWidth,
    size,
    gapDegree,
  } = props;

  const isGradient = color && typeof color === 'object';

  const stroke = isGradient ? `#FFF` : undefined;

  // ========================== Circle ==========================
  const halfSize = size / 2;

  const circleNode = (
    <circle
      className={clsx(`${prefixCls}-circle-path`, className)}
      r={radius}
      cx={halfSize}
      cy={halfSize}
      stroke={stroke}
      strokeLinecap={strokeLinecap}
      strokeWidth={strokeWidth}
      opacity={ptg === 0 ? 0 : 1}
      style={circleStyleForStack}
      ref={ref}
    />
  );

  // ========================== Render ==========================
  if (!isGradient) {
    return circleNode;
  }

  return (
    <CircleGradient color={color} gradientId={gradientId} size={size} gapDegree={gapDegree}>
      {circleNode}
    </CircleGradient>
  );
});

export function CircleGradient({
  children,
  color,
  gradientId,
  size,
  gapDegree,
}: React.PropsWithChildren<
  Pick<ColorGradientProps, 'gradientId' | 'size' | 'gapDegree'> & { color: StrokeColorObject }
>) {
  const maskId = `${gradientId}-conic`;

  const fromDeg = gapDegree ? `${180 + gapDegree / 2}deg` : '0deg';

  const stops = Object.entries(color)
    .map(([key, value]) => ({ offset: parseFloat(key), value }))
    .filter(({ offset, value }) => Number.isFinite(offset) && typeof value === 'string')
    .sort((a, b) => a.offset - b.offset);
  const getPtgColors = (scale: number) =>
    stops.map(({ offset, value }) => `${value} ${Math.floor(offset * scale)}%`);

  const conicColors = getPtgColors((360 - gapDegree) / 360);
  const linearColors = getPtgColors(1);

  const conicColorBg = `conic-gradient(from ${fromDeg}, ${conicColors.join(', ')})`;
  const linearColorBg = `linear-gradient(to ${gapDegree ? 'bottom' : 'top'}, ${linearColors.join(
    ', ',
  )})`;

  return (
    <>
      <mask id={maskId}>{children}</mask>
      <foreignObject x={0} y={0} width={size} height={size} mask={`url(#${maskId})`}>
        <Block bg={linearColorBg}>
          <Block bg={conicColorBg} />
        </Block>
      </foreignObject>
    </>
  );
}

if (process.env.NODE_ENV !== 'production') {
  PtgCircle.displayName = 'PtgCircle';
}

export default PtgCircle;
