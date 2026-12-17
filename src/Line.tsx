import * as React from 'react';
import { clsx } from 'clsx';
import { useId } from '@rc-component/util';
import { useTransitionDuration, defaultProps } from './common';
import type { ProgressProps } from './interface';
import getIndeterminateLine from './utils/getIndeterminateLine';

const Line: React.FC<ProgressProps> = (props) => {
  const {
    id,
    className,
    percent,
    prefixCls,
    strokeColor,
    strokeLinecap,
    strokeWidth,
    style,
    railColor,
    railWidth,
    transition,
    loading,
    classNames = {},
    styles = {},
    ...restProps
  } = {
    ...defaultProps,
    ...props,
  };

  const mergedId = useId(id);

  // Circle-only options can be present when sharing ProgressProps.
  delete restProps.gapPosition;
  delete restProps.gapDegree;
  delete restProps.steps;
  const percentList = Array.isArray(percent) ? percent : [percent];
  const strokeColorList = Array.isArray(strokeColor) ? strokeColor : [strokeColor];

  const paths = useTransitionDuration();

  const center = strokeWidth / 2;
  const right = 100 - strokeWidth / 2;
  const roundedPathLength = right - center;
  const roundedTailStart = Math.max(0, roundedPathLength - center);
  const roundedTailScale = (roundedPathLength - roundedTailStart) / (100 - roundedTailStart);
  const pathString = `M ${strokeLinecap === 'round' ? center : 0},${center}
         L ${strokeLinecap === 'round' ? right : 100},${center}`;
  const viewBoxString = `0 0 100 ${strokeWidth}`;
  let stackPtg = 0;
  const { indeterminateStyleProps, indeterminateStyleAnimation } = getIndeterminateLine({
    id: mergedId,
    loading,
    percent: percentList[0],
    strokeLinecap,
    strokeWidth,
  });

  return (
    <svg
      id={id}
      className={clsx(`${prefixCls}-line`, classNames.root, className)}
      viewBox={viewBoxString}
      preserveAspectRatio="none"
      style={{
        ...styles.root,
        ...style,
      }}
      role="presentation"
      {...restProps}
    >
      <path
        className={clsx(`${prefixCls}-line-rail`, classNames.rail)}
        d={pathString}
        strokeLinecap={strokeLinecap}
        stroke={railColor}
        strokeWidth={railWidth ?? strokeWidth}
        fillOpacity="0"
        style={styles.rail}
      />
      {percentList.map((ptg, index) => {
        const dashPercent =
          strokeLinecap === 'round'
            ? 1 - strokeWidth / 100
            : strokeLinecap === 'square'
              ? 1 - strokeWidth / 2 / 100
              : 1;
        const dashOffset =
          strokeLinecap === 'round' && stackPtg > roundedTailStart && stackPtg < 100
            ? roundedTailStart + (stackPtg - roundedTailStart) * roundedTailScale
            : stackPtg;
        const isEmptyStackedTrack = !loading && percentList.length > 1 && ptg === 0;
        const pathStyle: React.CSSProperties = {
          strokeDasharray: `${ptg * dashPercent}px, 100px`,
          strokeDashoffset: `-${dashOffset}px`,
          transition:
            transition ||
            'stroke-dashoffset 0.3s ease 0s, stroke-dasharray .3s ease 0s, stroke 0.3s linear',
          ...indeterminateStyleProps,
        };
        const color = strokeColorList[index] || strokeColorList[strokeColorList.length - 1];
        stackPtg += ptg;
        return (
          <path
            key={index}
            className={clsx(`${prefixCls}-line-path`, classNames.track)}
            d={pathString}
            strokeLinecap={isEmptyStackedTrack ? 'butt' : strokeLinecap}
            stroke={color as string}
            strokeWidth={strokeWidth}
            fillOpacity="0"
            ref={(elem) => {
              // https://reactjs.org/docs/refs-and-the-dom.html#callback-refs
              // React will call the ref callback with the DOM element when the component mounts,
              // and call it with `null` when it unmounts.
              // Refs are guaranteed to be up-to-date before componentDidMount or componentDidUpdate fires.

              paths[index] = elem;
            }}
            style={{ ...pathStyle, ...styles.track }}
          />
        );
      })}
      {indeterminateStyleAnimation}
    </svg>
  );
};

if (process.env.NODE_ENV !== 'production') {
  Line.displayName = 'Line';
}

export default Line;
