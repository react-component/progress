/* eslint-disable react/no-render-return-value */
// eslint-disable-next-line max-classes-per-file
import React from 'react';
import { render } from '@testing-library/react';
import { Circle } from '../src';

describe('Circle.conic', () => {
  it('should work', () => {
    const { asFragment } = render(
      <Circle
        percent={100}
        strokeWidth={6}
        strokeColor={{
          conic: true,
          '0%': 'green',
          '99%': 'red',
          '100%': 'blue',
        }}
      />,
    );

    expect(asFragment()).toMatchSnapshot();
  });

  it('uses a separate mask for each gradient segment in one circle', () => {
    const { container } = render(
      <Circle
        id="upload"
        percent={[25, 50]}
        strokeColor={[
          { '0%': 'red', '100%': 'orange' },
          { '0%': 'green', '100%': 'blue' },
        ]}
      />,
    );

    const masks = container.querySelectorAll('mask');
    const tracks = container.querySelectorAll('foreignObject');
    expect(masks).toHaveLength(2);
    expect(tracks).toHaveLength(2);
    expect(masks[0].id).not.toBe(masks[1].id);
    tracks.forEach((track, index) => {
      expect(track.getAttribute('mask')).toBe(`url(#${masks[index].id})`);
    });
  });

  it('gapDegree', () => {
    const { asFragment } = render(
      <Circle
        percent={100}
        gapDegree={70}
        strokeWidth={6}
        strokeColor={{
          conic: true,
          '0%': 'green',
          '99%': 'red',
          '100%': 'blue',
        }}
      />,
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
