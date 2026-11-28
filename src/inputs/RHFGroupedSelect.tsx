import Divider from '@mui/material/Divider';
import ListSubheader from '@mui/material/ListSubheader';
import MenuItem from '@mui/material/MenuItem';
import { forwardRef } from 'react';

import { RHFSelect, type RHFSelectProps, type SelectOption } from './RHFSelect';

export interface SelectOptionGroup {
  /** Groups without a label are separated by a divider only. */
  label?: string;
  options: SelectOption[];
}

export type RHFGroupedSelectProps = Omit<RHFSelectProps, 'options'> & {
  groups: SelectOptionGroup[];
};

/**
 * A form dropdown whose options are split into labelled groups.
 *
 * @example
 * <RHFGroupedSelect name="assignee" label="Assignee"
 *   groups={[{ label: 'Adults', options: adults }, { label: 'Kids', options: kids }]} />
 */
export const RHFGroupedSelect = forwardRef<HTMLInputElement, RHFGroupedSelectProps>(
  ({ groups, children, ...props }, ref) => (
    <RHFSelect ref={ref} {...props} options={[]}>
      {/* MUI Select reads its direct children, so the rows must be a flat array. */}
      {groups.flatMap((group, groupIndex) => [
        groupIndex > 0 ? <Divider key={`divider-${groupIndex}`} component="li" /> : null,
        group.label ? (
          <ListSubheader
            key={`header-${groupIndex}`}
            disableSticky
            sx={{
              fontSize: '0.7rem',
              color: 'text.secondary',
              lineHeight: '1.5rem',
              background: 'transparent',
            }}
          >
            {group.label}
          </ListSubheader>
        ) : null,
        ...group.options.map(option => (
          <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.content ?? option.label}
          </MenuItem>
        )),
      ])}
      {children}
    </RHFSelect>
  )
);

RHFGroupedSelect.displayName = 'RHFGroupedSelect';
