import { render, screen } from '@testing-library/react';

import {
  PageHeaderProvider,
  usePageHeader,
  usePageHeaderState,
  usePrimaryAction,
} from '../../src/core/pageHeader/PageHeaderContext';

const Bar = () => {
  const { title, primaryAction } = usePageHeaderState();

  return (
    <p>
      {title}|{primaryAction ? 'create' : 'none'}
    </p>
  );
};

const Screen = ({ title, action }: { title: string; action: (() => void) | null }) => {
  usePageHeader(title);
  usePrimaryAction(action);

  return null;
};

describe('page header slots with stacked screens', () => {
  const app = (isDetailOpen: boolean) => (
    <PageHeaderProvider>
      <Bar />
      <Screen title="List" action={() => {}} />
      {isDetailOpen && <Screen title="Detail" action={null} />}
    </PageHeaderProvider>
  );

  it('shows the top screen and restores the one below when it leaves', () => {
    const { rerender } = render(app(false));
    expect(screen.getByText('List|create')).toBeInTheDocument();

    rerender(app(true));
    expect(screen.getByText('Detail|none')).toBeInTheDocument();

    rerender(app(false));
    expect(screen.getByText('List|create')).toBeInTheDocument();
  });
});
