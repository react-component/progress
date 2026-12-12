import { useRef, useEffect } from 'react';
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
  customDuration?: string,
): SVGPathElement[] => {
  const pathsRef = useRef<SVGPathElement[]>([]);
  const prevTimeStamp = useRef(null);
  const appliedDurations = useRef(new WeakMap<SVGPathElement, string>());

  useEffect(() => {
    const now = Date.now();
    let updated = false;

    pathsRef.current.forEach((path) => {
      if (!path) {
        return;
      }

      const pathStyle = path.style;
      if (customTransition !== undefined || customDuration !== undefined) {
        if (
          customDuration === undefined &&
          pathStyle.transitionDuration === appliedDurations.current.get(path)
        ) {
          pathStyle.removeProperty('transition-duration');
          if (customTransition !== undefined) {
            pathStyle.transition = customTransition;
          }
        }
        appliedDurations.current.delete(path);
        return;
      }

      updated = true;
      const rapidUpdate = prevTimeStamp.current && now - prevTimeStamp.current < 100;
      pathStyle.transitionDuration = rapidUpdate ? '0s, 0s' : '.3s, .3s, .3s, .06s';
      appliedDurations.current.set(path, pathStyle.transitionDuration);
    });

    if (updated) {
      prevTimeStamp.current = Date.now();
    }
  });

  return pathsRef.current;
};
