import type { SxProps, Theme } from '@mui/material/styles';
import type { SystemStyleObject } from '@mui/system';

type SxItem = boolean | SystemStyleObject<Theme> | ((theme: Theme) => SystemStyleObject<Theme>);

/** Concatenates `sx` values so that later ones win, keeping array and function forms intact. */
export const mergeSx = (...values: (SxProps<Theme> | undefined | false)[]): SxProps<Theme> =>
  values.flatMap(value => (value ? (Array.isArray(value) ? value : [value]) : [])) as SxItem[];
