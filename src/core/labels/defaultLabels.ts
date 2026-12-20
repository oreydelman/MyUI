/** Every user-facing string the library renders on its own. */
export interface MyUILabels {
  cancel: string;
  confirm: string;
  delete: string;
  create: string;
  update: string;
  retry: string;
  reload: string;
  close: string;
  back: string;
  clear: string;
  more: string;
  signedInAs: string;
  undo: string;
  search: string;
  viewAll: string;
  help: string;
  loading: string;
  loadError: string;
  errorTitle: string;
  errorDescription: string;
  noOptions: string;
  chooseIcon: string;
  edit: string;
  chooseFiles: string;
  dropFiles: string;
  dropFilesActive: string;
  quickActions: string;
  mainNavigation: string;
  openMenu: string;
  closeMenu: string;
  collapseSidebar: string;
  expandSidebar: string;
  toggleTheme: string;
  swipeToDelete: string;
  previousDay: string;
  nextDay: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  openCalendar: string;
  increase: string;
  decrease: string;
  required: (field: string) => string;
  minValue: (field: string, min: number) => string;
  maxValue: (field: string, max: number) => string;
  minLength: (field: string, min: number) => string;
  maxLength: (field: string, max: number) => string;
  /**
   * Formats a message coming from the form's validation. Apps whose schemas emit translation keys
   * translate them here.
   */
  fieldError: (message: string, field: string) => string;
}

const named = (field: string) => field || 'This field';

export const defaultLabels: MyUILabels = {
  cancel: 'Cancel',
  confirm: 'Confirm',
  delete: 'Delete',
  create: 'Create',
  update: 'Update',
  retry: 'Retry',
  reload: 'Reload',
  close: 'Close',
  back: 'Back',
  clear: 'Clear',
  more: 'More actions',
  signedInAs: 'Signed in as',
  undo: 'Undo',
  search: 'Search',
  viewAll: 'See all',
  help: 'More information',
  loading: 'Loading…',
  loadError: 'Something went wrong while loading.',
  errorTitle: 'Something went wrong',
  errorDescription: 'Reload to try again.',
  noOptions: 'No options',
  chooseIcon: 'Choose an icon',
  edit: 'Edit',
  chooseFiles: 'Choose files',
  dropFiles: 'Drop files here, or choose them',
  dropFilesActive: 'Drop to add',
  quickActions: 'Quick actions',
  mainNavigation: 'Main navigation',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  collapseSidebar: 'Collapse sidebar',
  expandSidebar: 'Expand sidebar',
  toggleTheme: 'Toggle color theme',
  swipeToDelete: 'Delete',
  previousDay: 'Previous day',
  nextDay: 'Next day',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  openCalendar: 'Open calendar',
  increase: 'Increase',
  decrease: 'Decrease',
  required: field => `${named(field)} is required`,
  minValue: (field, min) => `${named(field)} must be at least ${min}`,
  maxValue: (field, max) => `${named(field)} must be at most ${max}`,
  minLength: (field, min) => `${named(field)} must be at least ${min} characters`,
  maxLength: (field, max) => `${named(field)} must be at most ${max} characters`,
  fieldError: message => message,
};
