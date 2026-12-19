import type { SvgIconComponent } from '@mui/icons-material';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { Row, type RowProps } from '../layout/Row';
import { duration, easing, media, radius, sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export interface SegmentedOption<TValue extends string> {
  value: TValue;
  /** Also the option's accessible name when only the icon shows. */
  label: string;
  /** Shown before the label, or alone with `iconOnly`. */
  icon?: SvgIconComponent;
  /** Shows only the icon; the label stays the accessible name. */
  iconOnly?: boolean;
}

export interface SegmentedToggleProps<TValue extends string> extends Omit<
  RowProps,
  'onChange' | 'children'
> {
  options: SegmentedOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel?: string;
  /** Give every option the width of the longest one. */
  equalWidth?: boolean;
}

const transition = `color ${duration.fast}ms ${easing.standard}`;

const slide = ['left', 'width']
  .map(property => `${property} ${duration.base}ms ${easing.standard}`)
  .join(', ');

/**
 * A view switch (range, sort, layout) with 2–4 short options. Not a form field.
 *
 * @example
 * <SegmentedToggle ariaLabel="Range" value={range} onChange={setRange}
 *   options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
 * <SegmentedToggle ariaLabel="View" value={view} onChange={setView}
 *   options={[{ value: 'bars', label: 'Bars', icon: BarChartIcon, iconOnly: true }]} />
 */
export const SegmentedToggle = <TValue extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  equalWidth = false,
  sx,
  ...props
}: SegmentedToggleProps<TValue>) => {
  const segments = useRef(new Map<string, HTMLButtonElement>());
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number }>();

  const measure = useCallback(() => {
    const node = segments.current.get(value);

    if (!node?.offsetWidth) {
      setBox(undefined);

      return;
    }

    const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = node;

    setBox(current =>
      current?.left === left &&
      current.top === top &&
      current.width === width &&
      current.height === height
        ? current
        : { left, top, width, height }
    );
  }, [value]);

  // Every render: labels, direction and fonts can all move the segments.
  useLayoutEffect(measure);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const observer = new ResizeObserver(measure);
    segments.current.forEach(node => observer.observe(node));

    return () => observer.disconnect();
  }, [measure]);

  return (
    <Row
      role="group"
      aria-label={ariaLabel}
      spacing={0.5}
      {...props}
      sx={mergeSx(
        {
          p: '4px',
          width: 'fit-content',
          position: 'relative',
          borderRadius: radius.pill,
          bgcolor: theme => alpha(theme.palette.text.secondary, 0.08),
          // Equal columns in a box that fits its content are all as wide as the widest one.
          ...(equalWidth && {
            display: 'grid',
            gridAutoFlow: 'column',
            gridAutoColumns: '1fr',
          }),
        },
        sx
      )}
    >
      {box && (
        <Box
          aria-hidden
          // Inline, so the right-to-left plugin does not mirror a measured position.
          style={box}
          sx={{
            position: 'absolute',
            borderRadius: radius.pill,
            bgcolor: theme => alpha(theme.palette.primary.main, 0.16),
            transition: slide,
            [media.reducedMotion]: { transition: 'none' },
          }}
        />
      )}
      {options.map(option => {
        const isSelected = value === option.value;
        const OptionIcon = option.icon;
        const isIconOnly = Boolean(option.iconOnly && OptionIcon);

        return (
          <ButtonBase
            key={option.value}
            ref={(node: HTMLButtonElement | null) => {
              if (node) {
                segments.current.set(option.value, node);
              } else {
                segments.current.delete(option.value);
              }
            }}
            aria-pressed={isSelected}
            aria-label={isIconOnly ? option.label : undefined}
            onClick={() => onChange(option.value)}
            sx={{
              px: 1.5,
              // A very short label ("Or") still gets an option that looks like the others.
              minWidth: 72,
              py: 0.5,
              borderRadius: radius.pill,
              typography: 'body2',
              fontSize: '0.8125rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              gap: 0.75,
              color: isSelected ? 'primary.main' : 'text.secondary',
              // Above the sliding highlight; until it is measured the segment carries the color.
              position: 'relative',
              bgcolor: theme =>
                isSelected && !box ? alpha(theme.palette.primary.main, 0.16) : 'transparent',
              transition,
              [media.coarsePointer]: { minHeight: sizes.touchTarget },
              [media.reducedMotion]: { transition: 'none' },
            }}
          >
            {OptionIcon && <OptionIcon aria-hidden sx={{ fontSize: 20 }} />}
            {!isIconOnly && option.label}
          </ButtonBase>
        );
      })}
    </Row>
  );
};
