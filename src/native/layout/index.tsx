import { type ComponentRef, forwardRef, type ReactNode } from 'react';
import {
  ScrollView,
  type ScrollViewProps,
  useWindowDimensions,
  View,
  type ViewProps,
} from 'react-native';

import { breakpoints } from '../../core/theme/tokens';
import { useIsMobile } from '../hooks/breakpoints';
import { useTheme } from '../theme/AppThemeProvider';
import { Stack, type StackProps } from './Stack';

export type { StackProps } from './Stack';
export type RowProps = StackProps;
export type ColumnProps = StackProps;
export type CenterProps = StackProps;

/**
 * Children side by side. Mirrors automatically in right-to-left layouts.
 *
 * @example
 * <Row spacing={1} alignItems="center"><Icon icon="home" /><AppText>Home</AppText></Row>
 */
export const Row = forwardRef<ComponentRef<typeof View>, RowProps>((props, ref) => (
  <Stack ref={ref} {...props} direction="row" />
));

Row.displayName = 'Row';

/**
 * Children stacked.
 *
 * @example
 * <Column spacing={2}>{fields}</Column>
 */
export const Column = forwardRef<ComponentRef<typeof View>, ColumnProps>((props, ref) => (
  <Stack ref={ref} {...props} direction="column" />
));

Column.displayName = 'Column';

/**
 * Centers its children on both axes and fills the space its parent gives it.
 *
 * @example
 * <Center><ActivityIndicator /></Center>
 */
export const Center = forwardRef<ComponentRef<typeof View>, CenterProps>((props, ref) => (
  <Column ref={ref} flex={1} alignItems="center" justifyContent="center" {...props} />
));

Center.displayName = 'Center';

/**
 * A row from 600 points up that stacks into a column on phones.
 *
 * @example
 * <ResponsiveRow spacing={2}>{controls}</ResponsiveRow>
 */
export const ResponsiveRow = forwardRef<ComponentRef<typeof View>, RowProps>((props, ref) => {
  const isMobile = useIsMobile();

  return <Stack ref={ref} alignItems="center" {...props} direction={isMobile ? 'column' : 'row'} />;
});

ResponsiveRow.displayName = 'ResponsiveRow';

export interface ScrollableColumnProps extends ScrollViewProps {
  /** Gap between children, in spacing steps. */
  spacing?: number;
}

/**
 * A column that scrolls vertically.
 *
 * @example
 * <ScrollableColumn spacing={1}>{rows}</ScrollableColumn>
 */
export const ScrollableColumn = forwardRef<ComponentRef<typeof ScrollView>, ScrollableColumnProps>(
  ({ spacing = 0, contentContainerStyle, ...props }, ref) => {
    const theme = useTheme();

    return (
      <ScrollView
        ref={ref}
        keyboardShouldPersistTaps="handled"
        {...props}
        contentContainerStyle={[{ gap: theme.spacing(spacing) }, contentContainerStyle]}
      />
    );
  }
);

ScrollableColumn.displayName = 'ScrollableColumn';

export interface PageLayoutProps extends ViewProps {
  children: ReactNode;
  /** Let a long page scroll with its content instead of filling the screen. */
  hasNaturalHeight?: boolean;
  spacing?: number;
}

/**
 * The container of every screen: responsive padding, 1600 point max width, centered.
 *
 * @example
 * <PageLayout hasNaturalHeight><SectionCard title="Today">{rows}</SectionCard></PageLayout>
 */
export const PageLayout = ({
  children,
  hasNaturalHeight = false,
  spacing = 2,
  style,
  ...props
}: PageLayoutProps) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const steps =
    width >= breakpoints.lg ? 5 : width >= breakpoints.md ? 4 : width >= breakpoints.sm ? 3 : 2;
  const content = (
    <Column
      spacing={spacing}
      {...props}
      style={[
        {
          width: '100%',
          maxWidth: theme.sizes.pageMaxWidth,
          alignSelf: 'center',
          paddingHorizontal: theme.spacing(steps),
          paddingVertical: theme.spacing(2),
        },
        !hasNaturalHeight && { flex: 1 },
        style,
      ]}
    >
      {children}
    </Column>
  );

  return hasNaturalHeight ? <ScrollableColumn>{content}</ScrollableColumn> : content;
};
