import HomeIcon from '@mui/icons-material/Home';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import TaskIcon from '@mui/icons-material/TaskAlt';
import { Button, Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { useUndoableAction } from '../src/web/hooks';
import { Column, Row } from '../src/web/layout';
import { SwipeToDelete } from '../src/web/motion';
import {
  CardGridSkeleton,
  EmptyState,
  ErrorBoundary,
  ErrorFallback,
  ErrorState,
  ListRow,
  ListSkeleton,
  LoadingScreen,
  PulseIcon,
  RollingNumber,
  RowEntrance,
  SectionCard,
  Skeleton,
  SlideOnChange,
  SnackbarProvider,
  UndoSnackbar,
  useSnackbar,
} from '../src/web/ui';

const meta: Meta = { title: 'UI/States and feedback' };

export default meta;

export const EmptyStateStory: StoryObj = {
  name: 'EmptyState',
  render: () => (
    <Column spacing={2}>
      <EmptyState
        icon={TaskIcon}
        title="No tasks yet"
        description="Add your first task so everyone sees what's due this week."
        action={{ label: 'Add task', onClick: () => {} }}
      />
      <EmptyState
        icon={SearchOffIcon}
        isMuted
        title="Nothing matches"
        action={{ label: 'Show all', onClick: () => {}, variant: 'outlined' }}
      />
      <EmptyState
        icon={TaskIcon}
        title="No documents yet"
        description="Drop files here, or choose them."
        action={{ label: 'Upload a file', onClick: () => {} }}
        onDropFiles={() => {}}
      />
      <EmptyState variant="inline" icon={TaskIcon} title="All done" />
    </Column>
  ),
};

export const ErrorStateStory: StoryObj = {
  name: 'ErrorState',
  render: () => <ErrorState onRetry={() => {}} />,
};

export const Skeletons: StoryObj = {
  name: 'ListSkeleton and CardGridSkeleton',
  render: () => (
    <Column spacing={3}>
      <ListSkeleton rows={3} />
      <CardGridSkeleton count={3} />
    </Column>
  ),
};

export const SkeletonStory: StoryObj = {
  name: 'Skeleton',
  render: () => (
    <Column spacing={1.5} sx={{ maxWidth: 360 }}>
      <Row spacing={1.5} alignItems="center">
        <Skeleton width={40} height={40} radius="pill" />
        <Column spacing={1} sx={{ flex: 1 }}>
          <Skeleton width="60%" height={14} />
          <Skeleton width="40%" height={12} />
        </Column>
      </Row>
      <Skeleton width="100%" height={120} radius="card" />
    </Column>
  ),
};

export const LoadingScreenStory: StoryObj = {
  name: 'LoadingScreen',
  render: () => <LoadingScreen icon={<HomeIcon />} />,
};

export const PulseIconStory: StoryObj = {
  name: 'PulseIcon',
  render: () => <PulseIcon icon={<HomeIcon />} animateEntry />,
};

export const ErrorFallbackStory: StoryObj = {
  name: 'ErrorFallback',
  render: () => <ErrorFallback />,
};

const Crash = (): never => {
  throw new Error('Story crash');
};

export const ErrorBoundaryStory: StoryObj = {
  name: 'ErrorBoundary',
  render: () => (
    <ErrorBoundary>
      <Crash />
    </ErrorBoundary>
  ),
};

const Toasts = () => {
  const { alertSuccess, alertError, alertWarning, alertInfo } = useSnackbar();

  return (
    <Column spacing={1} alignItems="flex-start">
      <Button variant="outlined" onClick={() => alertSuccess('Saved')}>
        Success
      </Button>
      <Button variant="outlined" onClick={() => alertError('Could not save')}>
        Error
      </Button>
      <Button variant="outlined" onClick={() => alertWarning('Almost full')}>
        Warning
      </Button>
      <Button variant="outlined" onClick={() => alertInfo('New version available')}>
        Info
      </Button>
    </Column>
  );
};

export const SnackbarProviderStory: StoryObj = {
  name: 'SnackbarProvider',
  render: () => (
    <SnackbarProvider>
      <Toasts />
    </SnackbarProvider>
  ),
};

const Undo = () => {
  const { pending, trigger, undo, expire } = useUndoableAction();

  return (
    <>
      <Button
        variant="contained"
        onClick={() => trigger({ id: String(Math.random()), commit: () => {}, rollback: () => {} })}
      >
        Remove item
      </Button>
      <UndoSnackbar
        open={!!pending}
        actionKey={pending?.id}
        message="Item removed"
        onUndo={undo}
        onExpire={expire}
      />
    </>
  );
};

export const UndoSnackbarStory: StoryObj = { name: 'UndoSnackbar', render: () => <Undo /> };

const SwipeList = () => {
  const [items, setItems] = useState(['Milk', 'Bread', 'Eggs']);
  const [lastDeleted, setLastDeleted] = useState<string>();
  const remove = (name: string) => {
    setItems(current => current.filter(item => item !== name));
    setLastDeleted(name);
  };

  return (
    <Column sx={{ gap: 2 }}>
      <Column>
        {items.map(name => (
          <RowEntrance key={name} isNew={name === lastDeleted}>
            <SwipeToDelete onDelete={() => remove(name)}>
              <ListRow title={name} onClick={() => {}} sx={{ bgcolor: 'background.paper' }} />
            </SwipeToDelete>
          </RowEntrance>
        ))}
      </Column>
      <Button
        disabled={!lastDeleted || items.includes(lastDeleted)}
        onClick={() => lastDeleted && setItems(current => [lastDeleted, ...current])}
      >
        Put back
      </Button>
    </Column>
  );
};

export const SwipeToDeleteStory: StoryObj = {
  name: 'SwipeToDelete and RowEntrance',
  render: () => <SwipeList />,
};

const Balance = () => {
  const [balance, setBalance] = useState(8450);

  return (
    <Column sx={{ gap: 2, alignItems: 'center' }}>
      <Typography variant="h4">
        <RollingNumber text={`${balance.toLocaleString('en-US')} ₪`} />
      </Typography>
      <Row sx={{ gap: 1 }}>
        <Button onClick={() => setBalance(balance - 50)}>−50</Button>
        <Button onClick={() => setBalance(balance + 1342)}>+1,342</Button>
      </Row>
    </Column>
  );
};

export const RollingNumberStory: StoryObj = {
  name: 'RollingNumber',
  render: () => <Balance />,
};

const Months = () => {
  const [month, setMonth] = useState(1);

  return (
    <Column sx={{ gap: 2 }}>
      <Row sx={{ gap: 1 }}>
        <Button onClick={() => setMonth(month - 1)}>Previous</Button>
        <Button onClick={() => setMonth(month + 1)}>Next</Button>
      </Row>
      <SlideOnChange position={month}>
        <SectionCard title={`Month ${month}`}>Slides in from the side it comes from</SectionCard>
      </SlideOnChange>
    </Column>
  );
};

export const SlideOnChangeStory: StoryObj = {
  name: 'SlideOnChange',
  render: () => <Months />,
};
