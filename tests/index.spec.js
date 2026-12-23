import React from 'react';
import { render, act, fireEvent } from '@testing-library/react';
import { Circle, Line } from '../src';

describe('Progress', () => {
  describe('Line', () => {
    it.each(['round', 'square', 'butt'])(
      'preserves the position of ordinary stacked %s tracks',
      (strokeLinecap) => {
        const { container } = render(
          <Line percent={[25, 25, 50]} strokeLinecap={strokeLinecap} strokeWidth={10} />,
        );
        const [, secondTrack, thirdTrack] = container.querySelectorAll('.rc-progress-line-path');

        expect(secondTrack.style.strokeDashoffset).toBe('-25px');
        expect(thirdTrack.style.strokeDashoffset).toBe('-50px');
      },
    );

    it.each(['round', 'square', 'butt'])(
      'keeps late stacked %s tracks separately visible',
      (strokeLinecap) => {
        const { container } = render(
          <Line percent={[90, 5, 5]} strokeLinecap={strokeLinecap} strokeWidth={10} />,
        );
        const [, secondTrack, thirdTrack] = container.querySelectorAll('.rc-progress-line-path');
        const [second, third] = [secondTrack, thirdTrack].map(
          (track) => -parseFloat(track.style.strokeDashoffset),
        );
        const pathLength = strokeLinecap === 'round' ? 90 : 100;

        expect(second).toBeGreaterThanOrEqual(85);
        expect(third).toBeGreaterThan(second);
        expect(third).toBeLessThan(pathLength);
      },
    );

    it.each(['round', 'square'])(
      'hides zero-length stacked %s tracks and restores their cap when active',
      (strokeLinecap) => {
        const { container, rerender } = render(
          <Line percent={[95, 0]} strokeLinecap={strokeLinecap} strokeWidth={10} />,
        );
        const [firstTrack, secondTrack] = container.querySelectorAll('.rc-progress-line-path');

        expect(firstTrack).toHaveAttribute('stroke-linecap', strokeLinecap);
        expect(secondTrack).toHaveAttribute('stroke-linecap', 'butt');

        rerender(<Line percent={[95, 5]} strokeLinecap={strokeLinecap} strokeWidth={10} />);

        expect(secondTrack).toHaveAttribute('stroke-linecap', strokeLinecap);
        expect(secondTrack.style.transition).toContain('stroke-dasharray');

        rerender(<Line percent={[95, 0]} strokeLinecap={strokeLinecap} strokeWidth={10} loading />);

        expect(secondTrack).toHaveAttribute('stroke-linecap', strokeLinecap);
        expect(secondTrack.style.animation).toContain('indeterminate-animate');
      },
    );

    it('change with animation', () => {
      function Demo() {
        const [percent, setPercent] = React.useState('0');
        return (
          <>
            <Line percent={percent} strokeWidth="1" />
            <button onClick={() => setPercent('30')}>change</button>
          </>
        );
      }
      const { container, getByText, unmount } = render(<Demo />);
      expect(container.firstChild).toMatchSnapshot();
      act(() => {
        getByText('change').click();
      });
      expect(container.firstChild).toMatchSnapshot();
      unmount();
    });
  });

  describe('Diff Line', () => {
    it('should match snapshot', () => {
      const { container } = render(
        <div>
          <Line percent={20} strokeLinecap="butt" />
          <br />
          <Line percent={20} strokeLinecap="round" />
          <br />
          <Line percent={20} strokeLinecap="square" />
        </div>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  it('should support zero rail width', () => {
    const { container } = render(
      <div>
        <Line percent={20} railWidth={0} />
        <Circle percent={20} railWidth={0} />
      </div>,
    );

    expect(container.querySelector('.rc-progress-line-rail')).toHaveAttribute('stroke-width', '0');
    expect(container.querySelector('.rc-progress-circle-rail')).toHaveAttribute(
      'stroke-width',
      '0',
    );
  });

  describe('Circle', () => {
    it('change with animation', () => {
      function Demo() {
        const [percent, setPercent] = React.useState('0');
        return (
          <>
            <Circle percent={percent} strokeWidth="1" />
            <button onClick={() => setPercent('30')}>change</button>
          </>
        );
      }
      const { container, getByText, unmount } = render(<Demo />);
      expect(container.firstChild).toMatchSnapshot();
      act(() => {
        getByText('change').click();
      });
      expect(container.firstChild).toMatchSnapshot();
      unmount();
    });

    it('should gradient works and circles have different gradient IDs', () => {
      const { container } = render(
        <div>
          <Circle
            percent={90}
            strokeWidth={6}
            strokeLinecap="round"
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
          />
          <Circle
            percent={90}
            strokeWidth={6}
            strokeLinecap="round"
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
          />
        </div>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should show right gapPosition', () => {
      const { container } = render(
        <div>
          <Circle
            percent={30}
            gapDegree={70}
            gapPosition="top"
            strokeWidth={6}
            strokeLinecap="square"
          />
          <Circle
            percent={30}
            gapDegree={70}
            gapPosition="bottom"
            strokeWidth={6}
            strokeLinecap="square"
          />
          <Circle
            percent={30}
            gapDegree={70}
            gapPosition="left"
            strokeWidth={6}
            strokeLinecap="square"
          />
          <Circle
            percent={30}
            gapDegree={70}
            gapPosition="right"
            strokeWidth={6}
            strokeLinecap="square"
          />
          <Circle
            percent={30}
            gapDegree={70}
            gapPosition="top"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <Circle percent={30} gapDegree={70} gapPosition="top" strokeWidth={6} />
        </div>,
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    // https://github.com/ant-design/ant-design/issues/30552
    it('should change strokeColor between gradient and color string correctly', () => {
      const gradientColor = {
        '0%': '#108ee9',
        '100%': '#87d068',
      };
      const { container, rerender } = render(<Circle strokeColor={gradientColor} />);
      expect(container.querySelector('.rc-progress-circle-path').style.cssText).not.toContain(
        'stroke:',
      );
      act(() => {
        rerender(<Circle strokeColor="#eeeeee" />);
      });
      expect(container.querySelector('.rc-progress-circle-path').style.cssText).toContain(
        'stroke: #eeeeee',
      );
      act(() => {
        rerender(<Circle strokeColor={gradientColor} />);
      });
      expect(container.querySelector('.rc-progress-circle-path').style.cssText).not.toContain(
        'stroke:',
      );
    });

    it('should support ts onClick', () => {
      const onClick = jest.fn();
      const { container } = render(
        <div>
          <Circle onClick={onClick} className="circle-target" />
          <Line onClick={onClick} className="line-target" />
        </div>,
      );
      act(() => {
        fireEvent.click(container.querySelector('.circle-target'));
      });
      expect(onClick).toHaveBeenCalledTimes(1);
      act(() => {
        fireEvent.click(container.querySelector('.line-target'));
      });
      expect(onClick).toHaveBeenCalledTimes(2);
    });

    it('should steps works with no error', () => {
      const steps = 4;
      const percent = 35;
      const { container, rerender } = render(
        <Circle
          steps={steps}
          percent={percent}
          strokeColor="red"
          railColor="grey"
          strokeWidth={20}
        />,
      );
      expect(container.querySelectorAll('.rc-progress-circle-path')).toHaveLength(steps);
      expect(container.querySelectorAll('.rc-progress-circle-path')[0].style.cssText).toContain(
        'stroke: red;',
      );
      expect(container.querySelectorAll('.rc-progress-circle-path')[1].style.cssText).toContain(
        'stroke: grey;',
      );
      act(() => {
        rerender(
          <Circle
            steps={steps}
            percent={percent}
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
            railColor="grey"
            strokeWidth={20}
          />,
        );
      });
      expect(
        container.querySelectorAll('.rc-progress-circle-path')[0].getAttribute('stroke'),
      ).toContain('url(');
    });
    it('should steps works with gap', () => {
      const { container } = render(
        <Circle
          steps={{ space: 2, count: 5 }}
          gapDegree={60}
          percent={50}
          strokeColor="red"
          railColor="grey"
          strokeWidth={20}
        />,
      );
      expect(container.querySelectorAll('.rc-progress-circle-path')).toHaveLength(5);
      expect(container.querySelectorAll('.rc-progress-circle-path')[0].style.cssText).toContain(
        'transform: rotate(120deg);',
      );
    });
  });

  it('should support percentage array changes', () => {
    function Demo() {
      const [subPathsCount, setSubPathsCount] = React.useState(2);
      const percent = 80;
      const multiPercentage = new Array(subPathsCount).fill(
        percent / subPathsCount,
        0,
        subPathsCount,
      );
      return (
        <>
          <Circle percent={multiPercentage} strokeWidth="1" data-testid="circle" />
          <Line percent={multiPercentage} strokeWidth="1" />
          <button onClick={() => setSubPathsCount(4)}>change</button>
        </>
      );
    }
    const { getByText, container, unmount } = render(<Demo />);
    expect(container.firstChild).toMatchSnapshot();
    act(() => {
      getByText('change').click();
    });
    expect(container.firstChild).toMatchSnapshot();
    unmount();
  });
});
