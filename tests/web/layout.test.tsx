import { screen } from '@testing-library/react';
import { createRef } from 'react';

import {
  Center,
  Column,
  PageLayout,
  ResponsiveRow,
  Row,
  ScrollableColumn,
} from '../../src/web/layout';
import { renderUI, setViewport } from './utils';

describe('layout primitives', () => {
  it.each([
    ['Row', Row],
    ['Column', Column],
    ['Center', Center],
    ['ScrollableColumn', ScrollableColumn],
    ['ResponsiveRow', ResponsiveRow],
    ['PageLayout', PageLayout],
  ])('%s renders children and forwards its ref', (_name, Component) => {
    const ref = createRef<HTMLDivElement>();

    renderUI(<Component ref={ref}>content</Component>);

    expect(screen.getByText('content')).toBe(ref.current);
  });

  it('sets the flex direction', () => {
    renderUI(
      <>
        <Row>row</Row>
        <Column>column</Column>
      </>
    );

    expect(screen.getByText('row')).toHaveStyle({ flexDirection: 'row' });
    expect(screen.getByText('column')).toHaveStyle({ flexDirection: 'column' });
  });

  it('ResponsiveRow stacks on phones', () => {
    setViewport(400);
    renderUI(<ResponsiveRow>stacked</ResponsiveRow>);

    expect(screen.getByText('stacked')).toHaveStyle({ flexDirection: 'column' });
  });

  it('lets sx override the defaults', () => {
    renderUI(<ScrollableColumn sx={{ overflowX: 'auto' }}>scroll</ScrollableColumn>);

    expect(screen.getByText('scroll')).toHaveStyle({ overflowX: 'auto', overflowY: 'auto' });
  });

  it('scrolls its rows instead of squeezing them when it is shorter than its content', () => {
    renderUI(
      <ScrollableColumn maxHeight={50}>
        <div>first row</div>
      </ScrollableColumn>
    );

    expect(screen.getByText('first row')).toHaveStyle({ flexShrink: '0' });
  });

  it('lets a plain sx clear its responsive padding', () => {
    // jsdom ignores @media when computing styles, so read the rules emitted for the element.
    const cssFor = (element: HTMLElement) =>
      [...document.querySelectorAll('style')]
        .map(style => style.textContent ?? '')
        .join('')
        .split('}')
        .filter(rule => [...element.classList].some(name => rule.includes(`.${name}`)))
        .join('}');

    renderUI(
      <>
        <ScrollableColumn>padded</ScrollableColumn>
        <ScrollableColumn sx={{ pr: 0 }}>flush</ScrollableColumn>
      </>
    );

    expect(cssFor(screen.getByText('padded'))).toMatch(/padding-right:\s*8px/);
    expect(cssFor(screen.getByText('flush'))).not.toMatch(/padding-right:\s*8px/);
  });
});
