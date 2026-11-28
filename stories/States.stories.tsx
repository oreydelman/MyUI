import HomeIcon from '@mui/icons-material/Home';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import TaskIcon from '@mui/icons-material/TaskAlt';
import { Button } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { useUndoableAction } from '../src/web/hooks';
import { Column } from '../src/web/layout';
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

export const SwipeToDeleteStory: StoryObj = {
  name: 'SwipeToDelete',
  render: () => (
    <SwipeToDelete onDelete={() => window.alert('Deleted')}>
      <ListRow title="Drag me sideways" sx={{ bgcolor: 'background.paper' }} />
    </SwipeToDelete>
  ),
};
