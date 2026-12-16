import AddIcon from '@mui/icons-material/Add';
import Fab, { type FabProps } from '@mui/material/Fab';
import { alpha, useTheme } from '@mui/material/styles';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { useLabels } from '../../../core/labels/MyUIProvider';
import { usePageHeaderState } from '../../../core/pageHeader/PageHeaderContext';
import { useIsSmallScreen } from '../../hooks/breakpoints';
import { Column } from '../../layout/Column';
import { Row } from '../../layout/Row';
import { radius, sizes } from '../../theme/tokens';
import { findActiveItem, type NavItem } from '../navigation';
import { BottomNavItem } from './BottomNavItem';
import {
  centerSlotStyle,
  getBarStyle,
  getContainerStyle,
  getCreateButtonStyle,
  INDICATOR_INSET_BLOCK,
  INDICATOR_INSET_INLINE,
} from './styles';

const INDICATOR_SPRING = { type: 'spring', stiffness: 460, damping: 34, mass: 0.9 } as const;
const CENTER_SLOT_SPRING = { type: 'spring', stiffness: 420, damping: 36 } as const;

export interface BottomNavProps {
  /** Up to four destinations; the create button sits in the middle of them. */
  items: NavItem[];
  /** Accessible name of the create button. Defaults to the `create` label. */
  createLabel?: string;
  createIcon?: ReactNode;
  /** Extra attributes of the create button, e.g. a `data-*` hook for a guided tour. */
  createButtonProps?: Omit<FabProps, 'onClick' | 'children' | 'sx'> &
    Record<`data-${string}`, string>;
}

/**
 * Mobile tab bar with a sliding indicator and a raised create button that runs the page's
 * `usePrimaryAction`. Renders nothing from `md` up. `AppLayout` renders it for you.
 *
 * @example
 * <BottomNav items={bottomItems} />
 */
export const BottomNav = ({
  items,
  createLabel,
  createIcon = <AddIcon />,
  createButtonProps,
}: BottomNavProps) => {
  const isSmallScreen = useIsSmallScreen();
  const { pathname } = useLocation();
  const theme = useTheme();
  const labels = useLabels();
  const shouldReduceMotion = useReducedMotion();
  const { primaryAction } = usePageHeaderState();

  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ x: 0, width: 0, visible: false });
  const [canSlide, setCanSlide] = useState(false);

  const activeItem = findActiveItem(items, pathname);
  const activeIndex = activeItem ? items.indexOf(activeItem) : -1;
  const titles = items.map(item => item.title).join('|');

  useLayoutEffect(() => {
    const measure = () => {
      const element = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
      const next = element
        ? {
            x: element.offsetLeft + INDICATOR_INSET_INLINE,
            width: Math.max(0, element.offsetWidth - INDICATOR_INSET_INLINE * 2),
            visible: true,
          }
        : null;

      setIndicator(previous => {
        const target = next ?? { ...previous, visible: false };
        const isSame =
          previous.x === target.x &&
          previous.width === target.width &&
          previous.visible === target.visible;

        return isSame ? previous : target;
      });
    };

    measure();
    window.addEventListener('resize', measure);
    // The items resize while the center slot opens or closes, so the indicator follows them.
    const observer = new ResizeObserver(measure);
    itemRefs.current.forEach(element => element && observer.observe(element));

    return () => {
      window.removeEventListener('resize', measure);
      observer.disconnect();
    };
  }, [activeIndex, isSmallScreen, theme.direction, titles]);

  // The first position is applied without animation so the pill doesn't fly in on load.
  useEffect(() => {
    setCanSlide(true);
  }, []);

  if (!isSmallScreen) {
    return null;
  }

  const slotTransition = shouldReduceMotion ? { duration: 0 } : CENTER_SLOT_SPRING;
  const half = Math.ceil(items.length / 2);
  const renderItem = (item: NavItem, index: number) => (
    <BottomNavItem
      key={item.route}
      ref={element => {
        itemRefs.current[index] = element;
      }}
      item={item}
      isActive={index === activeIndex}
    />
  );

  return (
    <Column component="nav" aria-label={labels.mainNavigation} sx={getContainerStyle()}>
      <Row sx={getBarStyle()}>
        {/* Inline styles are not mirrored in RTL: physical left + measured offsetLeft is right. */}
        <motion.div
          aria-hidden
          initial={false}
          animate={{ x: indicator.x, width: indicator.width, opacity: indicator.visible ? 1 : 0 }}
          transition={canSlide && !shouldReduceMotion ? INDICATOR_SPRING : { duration: 0 }}
          style={{
            position: 'absolute',
            left: 0,
            top: INDICATOR_INSET_BLOCK,
            height: sizes.bottomNavHeight - INDICATOR_INSET_BLOCK * 2,
            borderRadius: radius.indicator,
            backgroundColor: alpha(theme.palette.primary.main, 0.16),
            pointerEvents: 'none',
          }}
        />
        {items.slice(0, half).map(renderItem)}
        <motion.div
          initial={false}
          animate={{ flexGrow: primaryAction ? 1 : 0 }}
          transition={slotTransition}
          style={centerSlotStyle}
        >
          <AnimatePresence>
            {primaryAction && (
              <motion.div
                key="create"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={slotTransition}
              >
                <Fab
                  color="primary"
                  aria-label={createLabel ?? labels.create}
                  {...createButtonProps}
                  onClick={primaryAction}
                  sx={getCreateButtonStyle()}
                >
                  {createIcon}
                </Fab>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        {items.slice(half).map((item, index) => renderItem(item, index + half))}
      </Row>
    </Column>
  );
};
