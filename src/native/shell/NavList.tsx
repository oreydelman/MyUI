import { useRef, useState } from 'react';
import { Animated, type LayoutRectangle, Pressable, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { isCollapsibleSection } from '../../core/navigation';
import { AppText } from '../primitives/AppText';
import { Divider } from '../primitives/Divider';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { getPressTint } from '../theme/color';
import { NavBadge } from './NavBadge';
import {
  findShellItem,
  getItemAccessibilityLabel,
  getItemIcon,
  type NavItem,
  type NavSection,
} from './navigation';
import { SectionClosedIcon, SectionOpenIcon } from './shellIcons';
import { useSidebar } from './SidebarContext';
import { useRevealBottom } from './useRevealOnScroll';
import { useSlidingValue } from './useSlidingValue';

export type NavHighlight = 'sliding' | 'simple';

// Heights are fixed so the highlight can add up everything above the active row. Measuring each
// row would miss moves: react-native-web only reports layout when a size changes.
const ROW_METRICS = {
  panel: { height: 40, gap: 2, headerHeight: 28, titleToggleHeight: 36 },
  drawer: { height: 44, gap: 4, headerHeight: 36, titleToggleHeight: 36 },
} as const;

const DIVIDER_HEIGHT = 9;
const LIST_PADDING = 8;

interface NavListProps {
  sections: NavSection[];
  pathname: string;
  onNavigate: (route: string) => void;
  highlight: NavHighlight;
  isSectionOpen: (section: NavSection) => boolean;
  onToggleSection: (id: string) => void;
}

interface NavRowProps {
  item: NavItem;
  isActive: boolean;
  isNested: boolean;
  hasOwnBackground: boolean;
  onPress: () => void;
}

const NavRow = ({ item, isActive, isNested, hasOwnBackground, onPress }: NavRowProps) => {
  const theme = useTheme();
  const { expanded, isDrawer } = useSidebar();
  const { height, gap } = ROW_METRICS[isDrawer ? 'drawer' : 'panel'];

  return (
    <View style={{ paddingVertical: gap, paddingHorizontal: theme.spacing(1) }}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={getItemAccessibilityLabel(item)}
        accessibilityState={{ selected: isActive }}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          {
            height,
            borderRadius: theme.radius.row,
            gap: theme.spacing(1),
            paddingStart: expanded ? theme.spacing(isNested ? 4 : 2) : 0,
            paddingEnd: expanded ? theme.spacing(2) : 0,
            backgroundColor: hasOwnBackground
              ? theme.colors.action.selected
              : pressed && !isActive
                ? getPressTint(theme)
                : 'transparent',
          },
          !expanded && styles.centered,
        ]}
      >
        <Icon
          icon={getItemIcon(item, isActive)}
          size={24}
          color={isActive ? 'primary' : 'action.active'}
        />
        {expanded && (
          <>
            <AppText
              variant="body1"
              color={isActive ? 'primary' : 'text.primary'}
              numberOfLines={1}
              style={styles.label}
            >
              {item.title}
            </AppText>
            <NavBadge variant="row" badge={item.badge} />
          </>
        )}
      </Pressable>
    </View>
  );
};

interface SectionHeaderProps {
  section: NavSection;
  isCollapsible: boolean;
  isOpen: boolean;
  hasActiveItem: boolean;
  onToggle: () => void;
}

const SectionHeader = ({
  section,
  isCollapsible,
  isOpen,
  hasActiveItem,
  onToggle,
}: SectionHeaderProps) => {
  const theme = useTheme();
  const { isDrawer } = useSidebar();
  const { height, gap, headerHeight, titleToggleHeight } =
    ROW_METRICS[isDrawer ? 'drawer' : 'panel'];
  // On the wide panel a group with an icon looks like a row; elsewhere it is a quiet caption.
  const isRow = isCollapsible && !isDrawer && section.icon !== undefined;
  const captionHeight = isCollapsible ? titleToggleHeight : headerHeight;
  const color = isRow ? (hasActiveItem ? 'primary' : 'text.primary') : 'text.secondary';
  const blockHeight = isRow ? height + gap * 2 : captionHeight;
  const title = (
    <AppText
      variant={isRow ? 'body1' : 'caption'}
      weight={isRow ? undefined : 'semibold'}
      color={color}
      numberOfLines={1}
      style={styles.label}
    >
      {section.title}
    </AppText>
  );

  if (!isCollapsible) {
    return (
      <View
        accessibilityRole="header"
        style={[styles.header, { height: blockHeight, paddingHorizontal: theme.spacing(3) }]}
      >
        {title}
      </View>
    );
  }

  return (
    <View style={[styles.header, { height: blockHeight, paddingHorizontal: theme.spacing(1) }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={section.title}
        accessibilityState={{ expanded: isOpen }}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.row,
          {
            height: isRow ? height : captionHeight,
            borderRadius: theme.radius.row,
            gap: theme.spacing(1),
            paddingHorizontal: theme.spacing(2),
            backgroundColor: pressed ? getPressTint(theme) : 'transparent',
          },
        ]}
      >
        {isRow && section.icon && (
          <Icon icon={section.icon} size={24} color={hasActiveItem ? 'primary' : 'action.active'} />
        )}
        {title}
        <Icon
          icon={isOpen ? SectionOpenIcon : SectionClosedIcon}
          size={isRow ? 24 : 18}
          color={color}
        />
      </Pressable>
    </View>
  );
};

/** The sections of the side panel and the drawer, with the highlight behind the active row. */
export const NavList = ({
  sections,
  pathname,
  onNavigate,
  highlight,
  isSectionOpen,
  onToggleSection,
}: NavListProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const { expanded, isDrawer } = useSidebar();
  const [listHeight, setListHeight] = useState<number>();
  const revealBottom = useRevealBottom();
  const revealedIds = useRef(new Set<string>());
  const { height, gap, headerHeight, titleToggleHeight } =
    ROW_METRICS[isDrawer ? 'drawer' : 'panel'];
  const rowPitch = height + gap * 2;

  const ordered = [
    ...sections.filter(section => !section.pinned),
    ...sections.filter(section => section.pinned),
  ];
  const activeItem = findShellItem(
    ordered.flatMap(section => section.items),
    pathname
  );
  const isCollapsible = (section: NavSection) =>
    expanded && (isDrawer ? Boolean(section.title) : isCollapsibleSection(section));
  const hasDivider = (index: number) => !expanded && index > 0;

  const getHeaderHeight = (section: NavSection) => {
    if (!expanded || !section.title) {
      return 0;
    }

    if (!isCollapsible(section)) {
      return headerHeight;
    }

    return !isDrawer && section.icon ? rowPitch : titleToggleHeight;
  };

  const getSectionHeight = (section: NavSection, index: number) =>
    (hasDivider(index) ? DIVIDER_HEIGHT : 0) +
    getHeaderHeight(section) +
    (isSectionOpen(section) ? section.items.length * rowPitch : 0);

  const getActiveTop = () => {
    const heights = ordered.map(getSectionHeight);
    const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
    const index = ordered.findIndex(section => activeItem && section.items.includes(activeItem));
    const section = ordered[index];

    if (!activeItem || !section || !isSectionOpen(section)) {
      return null;
    }

    let sectionTop = LIST_PADDING + sum(heights.slice(0, index));

    if (section.pinned) {
      if (listHeight === undefined) {
        return null;
      }

      // Pinned sections hang from the bottom, until the list is too long to leave a gap.
      const pinnedHeight = sum(heights.filter((_, other) => ordered[other].pinned));
      const gapAbove = listHeight - LIST_PADDING * 2 - sum(heights);
      const start = ordered.findIndex(other => other.pinned);

      sectionTop =
        LIST_PADDING +
        sum(heights) -
        pinnedHeight +
        Math.max(0, gapAbove) +
        sum(heights.slice(start, index));
    }

    return (
      sectionTop +
      (hasDivider(index) ? DIVIDER_HEIGHT : 0) +
      getHeaderHeight(section) +
      section.items.indexOf(activeItem) * rowPitch +
      gap
    );
  };

  // Opening a group, or landing on a page inside one, can leave its items below the fold.
  const revealOpenedGroup = (
    section: NavSection,
    { y, height: sectionHeight }: LayoutRectangle
  ) => {
    if (isDrawer || !isCollapsible(section) || !isSectionOpen(section)) {
      revealedIds.current.delete(section.id);

      return;
    }

    if (!revealedIds.current.has(section.id)) {
      revealedIds.current.add(section.id);
      revealBottom(y + sectionHeight);
    }
  };

  const activeTop = highlight === 'sliding' ? getActiveTop() : null;
  const translateY = useSlidingValue(activeTop, activeItem?.route);
  const firstPinned = ordered.find(section => section.pinned);

  return (
    <View
      testID="nav-list"
      accessibilityLabel={labels.mainNavigation}
      onLayout={event => setListHeight(event.nativeEvent.layout.height)}
      style={[styles.list, { paddingVertical: LIST_PADDING }]}
    >
      {highlight === 'sliding' && (
        <Animated.View
          testID="nav-highlight"
          pointerEvents="none"
          style={[
            styles.highlight,
            {
              height,
              start: theme.spacing(1),
              end: theme.spacing(1),
              borderRadius: theme.radius.row,
              backgroundColor: theme.colors.action.selected,
              opacity: activeTop === null ? 0 : 1,
              transform: [{ translateY }],
            },
          ]}
        />
      )}
      {ordered.map((section, index) => (
        <View
          key={section.id}
          testID={`nav-section-${section.id}`}
          onLayout={event => revealOpenedGroup(section, event.nativeEvent.layout)}
          style={section === firstPinned && styles.pinned}
        >
          {hasDivider(index) && (
            <View style={[styles.divider, { paddingHorizontal: theme.spacing(2) }]}>
              <Divider />
            </View>
          )}
          {expanded && section.title && (
            <SectionHeader
              section={section}
              isCollapsible={isCollapsible(section)}
              isOpen={isSectionOpen(section)}
              hasActiveItem={activeItem !== undefined && section.items.includes(activeItem)}
              onToggle={() => onToggleSection(section.id)}
            />
          )}
          {isSectionOpen(section) &&
            section.items.map(item => (
              <NavRow
                key={item.route}
                item={item}
                isActive={item === activeItem}
                isNested={!isDrawer && isCollapsible(section) && section.icon !== undefined}
                // A pinned row has no highlight behind it until the list is measured.
                hasOwnBackground={item === activeItem && activeTop === null}
                onPress={() => onNavigate(item.route)}
              />
            ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { flexGrow: 1 },
  highlight: { position: 'absolute', top: 0 },
  pinned: { marginTop: 'auto' },
  divider: { height: DIVIDER_HEIGHT, justifyContent: 'center' },
  header: { justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  centered: { justifyContent: 'center' },
  label: { flex: 1 },
});
