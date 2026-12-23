/* eslint-disable react/no-render-return-value */
// eslint-disable-next-line max-classes-per-file
import React from 'react';
import { render } from '@testing-library/react';
import { Circle } from '../src';

describe('Circle.conic', () => {
  it('shares one gradient across completed steps and preserves the remaining rail', () => {
    const color = { '0%': 'red', '100%': 'blue' };
    const { container, rerender } = render(
      <Circle steps={4} percent={50} strokeColor={color} railColor="grey" />,
    );
    expect(container.querySelectorAll('g circle')).toHaveLength(2);
    expect(container.querySelectorAll('foreignObject')).toHaveLength(1);
    expect(container.querySelector('foreignObject div div').getAttribute('style')).toContain(
      'conic-gradient(from 0deg, red 0%, blue 100%)',
    );
    expect(container.querySelectorAll('svg > circle')).toHaveLength(2);

    rerender(<Circle steps={4} percent={100} strokeColor={color} />);
    expect(container.querySelectorAll('g circle')).toHaveLength(4);
    rerender(<Circle steps={4} percent={0} strokeColor={color} />);
    expect(container.querySelector('foreignObject')).toBeNull();
    expect(container.querySelectorAll('svg > circle')).toHaveLength(4);
  });

  it('keeps completed steps with a track class visible outside the mask', () => {
    const { container } = render(
      <Circle
        steps={4}
        percent={50}
        strokeColor={{ '0%': 'red', '100%': 'blue' }}
        classNames={{ track: 'custom-track' }}
        fillOpacity={0}
      />,
    );
    const completed = container.querySelector('svg > g');
    expect(completed.querySelectorAll('.custom-track')).toHaveLength(2);
    const strokes = Array.from(container.querySelectorAll('mask use'), (layer) => {
      expect(layer.getAttribute('href')).toBe(`#${completed.id}`);
      return layer.getAttribute('stroke');
    });
    expect(strokes).toEqual(['white', 'none']);
    const backdrops = container.querySelectorAll('mask rect');
    expect(backdrops).toHaveLength(2);
    backdrops.forEach((rect) => expect(rect).toHaveAttribute('fill-opacity', '1'));
    expect(container.querySelector('mask g')).toHaveStyle({ mixBlendMode: 'difference' });
  });

  it('paints an explicit track stroke directly instead of masking it', () => {
    const { container } = render(
      <Circle
        steps={4}
        percent={50}
        strokeColor={{ '0%': 'red', '100%': 'blue' }}
        styles={{ track: { stroke: 'black' } }}
      />,
    );
    const steps = container.querySelectorAll('svg > circle');
    expect(steps).toHaveLength(4);
    steps.forEach((step) => expect(step).toHaveStyle({ stroke: 'black' }));
  });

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

  it.each([true, false])('only renders color stops when conic is %s', (conic) => {
    const { container } = render(
      <Circle percent={75} strokeColor={{ conic, '0%': 'green', '100%': 'blue' }} />,
    );
    const [linear, angular] = container.querySelectorAll('foreignObject div');
    expect(linear.getAttribute('style')).toContain('linear-gradient(to top, green 0%, blue 100%)');
    expect(angular.getAttribute('style')).toContain(
      'conic-gradient(from 0deg, green 0%, blue 100%)',
    );
  });

  it('sorts percentage stops numerically before applying the gap', () => {
    const { container } = render(
      <Circle
        percent={100}
        gapDegree={90}
        strokeColor={{ '100%': 'blue', '20%': 'red', '0%': 'green' }}
      />,
    );
    const [linear, angular] = container.querySelectorAll('foreignObject div');
    expect(linear.getAttribute('style')).toContain('green 0%, red 20%, blue 100%');
    expect(angular.getAttribute('style')).toContain('green 0%, red 15%, blue 75%');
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
