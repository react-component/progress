import React from 'react';
import { getAnimationName } from '../common';

interface IndeterminateOption {
  id: string;
  loading: boolean;
}

export default ({ id, loading }: IndeterminateOption) => {
  if (!loading) {
    return {
      indeterminateStyleProps: {},
      indeterminateStyleAnimation: null,
    };
  }

  const animationName = getAnimationName(id);

  return {
    indeterminateStyleProps: {
      transform: 'rotate(0deg)',
      animation: `${animationName} 1s linear infinite`,
    },
    indeterminateStyleAnimation: (
      <style>
        {`@keyframes ${animationName} {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }`}
      </style>
    ),
  };
};
