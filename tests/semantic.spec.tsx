import React from 'react';
import { render } from '@testing-library/react';
import { Circle, Line, type ProgressProps } from '../src';

describe('Semantic', () => {
  it('keeps circle options off the Line SVG when sharing props', () => {
    const props: ProgressProps = {
      gapDegree: 75,
      gapPosition: 'top',
      steps: { count: 4, gap: 2 },
      'aria-label': 'Upload',
    };
    const { container } = render(<Line {...props} data-testid="line" />);
    const svg = container.querySelector('svg');

    expect(svg).not.toHaveAttribute('gapDegree');
    expect(svg).not.toHaveAttribute('gapPosition');
    expect(svg).not.toHaveAttribute('steps');
    expect(svg).toHaveAttribute('aria-label', 'Upload');
    expect(svg).toHaveAttribute('data-testid', 'line');
  });

  it('hides decorative SVGs and supports explicit progress semantics', () => {
    const { container } = render(
      <>
        <Line percent={25} />
        <Circle
          percent={50}
          role="progressbar"
          aria-label="Upload progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={50}
        />
      </>,
    );

    const [line, circle] = container.querySelectorAll('svg');
    expect(line).toHaveAttribute('role', 'presentation');
    expect(circle).toHaveAttribute('role', 'progressbar');
    expect(circle).toHaveAccessibleName('Upload progress');
    expect(circle).toHaveAttribute('aria-valuemin', '0');
    expect(circle).toHaveAttribute('aria-valuemax', '100');
    expect(circle).toHaveAttribute('aria-valuenow', '50');
  });

  it('supports explicit progress semantics for lines', () => {
    const { container } = render(
      <Line
        id="download-progress"
        percent={25}
        role="progressbar"
        aria-label="Download progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={25}
      />,
    );

    const line = container.querySelector('svg');
    expect(line).toHaveAttribute('id', 'download-progress');
    expect(line).toHaveAttribute('role', 'progressbar');
    expect(line).toHaveAccessibleName('Download progress');
    expect(line).toHaveAttribute('aria-valuemin', '0');
    expect(line).toHaveAttribute('aria-valuemax', '100');
    expect(line).toHaveAttribute('aria-valuenow', '25');
  });

  it('does not replace a custom line transition duration', () => {
    const { container, rerender } = render(<Line percent={25} transition="stroke 1.2s linear" />);
    const track = container.querySelector<SVGPathElement>('.rc-progress-line-path');

    expect(track?.getAttribute('style')).not.toContain('transition-duration:');

    rerender(<Line percent={50} styles={{ track: { transitionDuration: '1.4s' } }} />);

    expect(track?.style.transitionDuration).toBe('1.4s');
  });

  it('restores the custom transition after a rapid default line update', () => {
    const transition =
      'stroke-dashoffset 0.3s ease 0s, stroke-dasharray .3s ease 0s, stroke 0.3s linear';
    const clock = jest.spyOn(Date, 'now').mockReturnValue(1000);
    try {
      const { container, rerender } = render(<Line percent={25} />);
      const track = container.querySelector<SVGPathElement>('.rc-progress-line-path');

      rerender(<Line percent={35} />);
      expect(track?.style.transitionDuration).toBe('0s, 0s');
      const restore = jest.spyOn(track!.style, 'transition', 'set');
      try {
        rerender(<Line percent={50} styles={{ track: { transition } }} />);
        expect(restore).toHaveBeenCalledWith(transition);
      } finally {
        restore.mockRestore();
      }

      rerender(<Line percent={75} />);
      rerender(
        <Line percent={90} styles={{ track: { transition, transitionDuration: '0s, 0s' } }} />,
      );
      expect(track?.style.transitionDuration).toBe('0s, 0s');
    } finally {
      clock.mockRestore();
    }
  });

  it.each([
    ['stroke 1s', undefined],
    ['stroke 3s', '2s'],
  ])('preserves fresh transition styles after updating to %s and %s', (transition, duration) => {
    const line = (value: string, transitionDuration: string | undefined) => (
      <Line
        percent={40}
        transition={value}
        styles={{
          track: {
            ...(transitionDuration === undefined ? {} : { transitionDuration }),
            transitionDelay: '400ms',
          },
        }}
      />
    );
    const initial = render(line('stroke 1s', '2s'));
    const track = ({ container }: typeof initial) =>
      container.querySelector<SVGPathElement>('.rc-progress-line-path')!.style;
    const apply = jest.spyOn(track(initial), 'setProperty');
    try {
      initial.rerender(line(transition, duration));
      expect(apply).toHaveBeenCalledWith('transition-delay', '400ms');
      const fresh = render(line(transition, duration));
      expect(track(initial).transitionDuration).toBe(track(fresh).transitionDuration);
      expect(track(initial).transitionDelay).toBe(track(fresh).transitionDelay);
    } finally {
      apply.mockRestore();
    }
  });

  it.each(['prop', 'track'])(
    'preserves an explicit duration when removing the %s transition',
    (source) => {
      const styles = { track: { transitionDuration: '2s', transitionDelay: '400ms' } };
      const { container, rerender } = render(
        <Line
          transition={source === 'prop' ? 'stroke 1s' : undefined}
          styles={{
            track: {
              ...styles.track,
              ...(source === 'track' ? { transition: 'stroke 1s' } : {}),
            },
          }}
        />,
      );
      const track = container.querySelector<SVGPathElement>('.rc-progress-line-path')!;

      rerender(<Line styles={styles} />);
      expect(track.style.transitionDuration).toBe('2s');
      expect(track.style.transitionDelay).toBe('400ms');
    },
  );

  it.each(['', undefined])(
    'does not restore an explicitly cleared track transition (%s)',
    (transition) => {
      const { container, rerender } = render(<Line transition="stroke 1s" />);
      const track = container.querySelector<SVGPathElement>('.rc-progress-line-path')!;

      rerender(<Line transition="stroke 1s" styles={{ track: { transition } }} />);
      expect(track.style.transition).toBe('');
      expect(track.style.transitionDuration).toBe('');
    },
  );

  describe('Circle', () => {
    function test(
      name: string,
      props: Partial<ProgressProps> = {},
      postCallback?: (cotainer: HTMLElement) => void,
    ) {
      it(name, () => {
        const classNames: ProgressProps['classNames'] = {
          root: 'my-root',
          rail: 'my-rail',
          track: 'my-track',
        };
        const styles = {
          root: { background: 'red' },
          rail: { background: 'blue' },
          track: { background: 'green' },
        };

        const { container } = render(
          <Circle percent={50} classNames={classNames} styles={styles} {...props} />,
        );

        expect(container.querySelector('.rc-progress-circle')).toHaveClass(classNames.root);
        expect(container.querySelector('.rc-progress-circle-rail')).toHaveClass(classNames.rail);
        expect(container.querySelector('.rc-progress-circle-path')).toHaveClass(classNames.track);

        expect(container.querySelector('.my-root')).toHaveStyle(styles.root);
        expect(container.querySelector('.my-rail')).toHaveStyle(styles.rail);
        expect(container.querySelector('.my-track')).toHaveStyle(styles.track);

        postCallback?.(container);
      });
    }

    test('basic');

    test(
      'gradient',
      {
        strokeColor: {
          '0%': '#f00',
          '100%': '#0f0',
        },
      },
      (container) => {
        expect(container.querySelector('foreignObject')).toBeTruthy();
      },
    );
  });

  describe('Line', () => {
    it('supports semantic classNames and styles', () => {
      const classNames: ProgressProps['classNames'] = {
        root: 'my-root',
        rail: 'my-rail',
        track: 'my-track',
      };
      const styles = {
        root: { background: 'red' },
        rail: { background: 'blue' },
        track: { background: 'green' },
      };

      const { container } = render(<Line percent={50} classNames={classNames} styles={styles} />);

      expect(container.querySelector('.rc-progress-line')).toHaveClass(classNames.root);
      expect(container.querySelector('.rc-progress-line-rail')).toHaveClass(classNames.rail);
      expect(container.querySelector('.rc-progress-line-path')).toHaveClass(classNames.track);

      expect(container.querySelector('.my-root')).toHaveStyle(styles.root);
      expect(container.querySelector('.my-rail')).toHaveStyle(styles.rail);
      expect(container.querySelector('.my-track')).toHaveStyle(styles.track);
    });
  });
});
