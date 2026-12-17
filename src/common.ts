import { useRef, useEffect, type CSSProperties } from 'react';
import type { ProgressProps } from './interface';

export const defaultProps: Partial<ProgressProps> = {
  percent: 0,
  prefixCls: 'rc-progress',
  strokeColor: '#2db7f5',
  strokeLinecap: 'round',
  strokeWidth: 1,
  railColor: '#D9D9D9',
  railWidth: 1,
  gapPosition: 'bottom',
  loading: false,
};

export const useTransitionDuration = (
  customTransition?: string,
  lineTrackStyle?: CSSProperties,
): SVGPathElement[] => {
  const pathsRef = useRef<SVGPathElement[]>([]);
  const prevTimeStamp = useRef(null);

  useEffect(() => {
    const now = Date.now();
    let updated = false;

    pathsRef.current.forEach((path) => {
      if (!path) {
        return;
      }

      const pathStyle = path.style;
      if (customTransition !== undefined) {
        pathStyle.transition = customTransition;
        for (const [name, value] of Object.entries(lineTrackStyle ?? {})) {
          if (name !== 'transition' && name.startsWith('transition') && typeof value === 'string') {
            pathStyle.setProperty(
              name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
              value,
            );
          }
        }
        return;
      }

      updated = true;
      const rapidUpdate = prevTimeStamp.current && now - prevTimeStamp.current < 100;
      pathStyle.transitionDuration = rapidUpdate ? '0s, 0s' : '.3s, .3s, .3s, .06s';
    });

    if (updated) {
      prevTimeStamp.current = Date.now();
    }
  });

  return pathsRef.current;
};
