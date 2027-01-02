import type { SelectProps } from '@mui/material/Select';
import { useState } from 'react';

import { useBackLayer } from '../hooks/useBackLayer';

type SelectOpenProps = Pick<SelectProps, 'open' | 'onOpen' | 'onClose'>;

/** Lets Back close a MUI select's list. Spread the result on the select. */
export const useSelectBackLayer = ({ open, onOpen, onClose }: SelectOpenProps = {}) => {
  const [isOpen, setIsOpen] = useState(false);

  useBackLayer(open ?? isOpen, () => {
    setIsOpen(false);
    onClose?.(new Event('close') as unknown as Parameters<NonNullable<typeof onClose>>[0]);
  });

  return {
    open: open ?? isOpen,
    onOpen: (event => {
      setIsOpen(true);
      onOpen?.(event);
    }) satisfies SelectProps['onOpen'],
    onClose: (event => {
      setIsOpen(false);
      onClose?.(event);
    }) satisfies SelectProps['onClose'],
  };
};
