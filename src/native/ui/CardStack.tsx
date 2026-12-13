import {
  cloneElement,
  type ComponentRef,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useState,
} from 'react';
import { type LayoutChangeEvent, Pressable, View, type ViewProps } from 'react-native';

import {
  CARD_ASPECT_RATIO,
  CARD_HEADER_HEIGHT,
  CARD_HEIGHT_PERCENT,
  CARD_STRIP_HEIGHT,
} from '../../core/cardStack';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha, darken, fixedColors, lighten } from '../theme/color';
import { MetricChip } from './MetricChip';

export interface CardStackItem {
  id: string;
  title: string;
  /** A small label beside the title, such as "Primary". */
  badge?: string;
  /** One line under the title. */
  caption?: ReactNode;
  /** A control at the end of the title row, usually a `MenuTriggerButton`. */
  action?: ReactNode;
  /** `primary` is the brand's dark surface; `neutral` is a quiet grey one. */
  tone?: 'primary' | 'neutral';
  onPress?: () => void;
}

export interface CardStackProps extends Omit<ViewProps, 'children'> {
  /** The first item is the front card, fully visible. The rest sit behind it as strips. */
  items: CardStackItem[];
  /** Branding on the front card, bottom end. */
  mark?: ReactNode;
}

const { white: WHITE, black: BLACK } = fixedColors;

// The surface is dark in every color mode, so controls on it must be light.
const lightenAction = (action: ReactNode) =>
  isValidElement<{ color?: string }>(action)
    ? cloneElement(action as ReactElement<{ color?: string }>, { color: alpha(WHITE, 0.85) })
    : action;

/**
 * Cards stacked like a wallet: the first is in front and fully visible, the others peek out above it
 * as strips, so nothing needs scrolling or swiping. Cards have the proportions of a bank card.
 *
 * @example
 * <CardStack items={cards} mark={<Logo />} />
 */
export const CardStack = forwardRef<ComponentRef<typeof View>, CardStackProps>(
  ({ items, mark, style, ...props }, ref) => {
    const theme = useTheme();
    const [width, setWidth] = useState(0);
    const hiddenHeight = (width * CARD_HEIGHT_PERCENT) / 100 - CARD_STRIP_HEIGHT;
    const measureWidth = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

    return (
      <View
        ref={ref}
        {...props}
        onLayout={event => {
          measureWidth(event);
          props.onLayout?.(event);
        }}
        // The front card is first in the tree so screen readers reach it first.
        style={[{ flexDirection: 'column-reverse', alignSelf: 'stretch' }, style]}
      >
        {items.map((item, index) => {
          const isFront = index === 0;
          const base =
            (item.tone ?? 'primary') === 'primary'
              ? theme.colors.primary.main
              : theme.colors.text.secondary;
          const border = alpha(
            (item.tone ?? 'primary') === 'primary' ? theme.colors.primary.light : base,
            0.32
          );

          return (
            <Pressable
              key={item.id}
              disabled={!item.onPress}
              onPress={item.onPress}
              accessibilityRole={item.onPress ? 'button' : undefined}
              style={{
                zIndex: items.length - index,
                alignSelf: 'stretch',
                aspectRatio: CARD_ASPECT_RATIO,
                // Pulls this card down behind the one in front, leaving one strip showing.
                marginBottom: isFront ? 0 : -hiddenHeight,
                paddingHorizontal: theme.spacing(1.75),
                paddingTop: theme.spacing(1),
                borderWidth: 1,
                borderColor: border,
                borderRadius: theme.radius.card,
                backgroundImage: `linear-gradient(140deg, ${darken(base, 0.55)} 0%, ${darken(base, 0.8)} 55%, ${darken(base, 0.65)} 100%)`,
                boxShadow: [
                  `0 -6px 14px ${alpha(BLACK, 0.4)}`,
                  `0 12px 24px ${alpha(BLACK, 0.4)}`,
                  `0 0 26px ${alpha(theme.colors.primary.main, 0.14)}`,
                ].join(', '),
                transform: isFront ? [{ perspective: 900 }, { rotateX: '2.5deg' }] : undefined,
                overflow: 'visible',
              }}
            >
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  start: 0,
                  end: 0,
                  borderRadius: theme.radius.card,
                  backgroundImage: `linear-gradient(115deg, transparent 32%, ${alpha(WHITE, 0.1)} 47%, transparent 62%)`,
                }}
              />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: theme.spacing(1),
                  height: CARD_HEADER_HEIGHT,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: theme.spacing(1),
                    flexShrink: 1,
                  }}
                >
                  <AppText
                    variant="subtitle1"
                    weight="semibold"
                    numberOfLines={1}
                    style={{ color: WHITE, flexShrink: 1 }}
                  >
                    {item.title}
                  </AppText>
                  {item.badge !== undefined && (
                    <MetricChip label={item.badge} color={theme.colors.primary.light} />
                  )}
                </View>
                <View style={{ height: CARD_HEADER_HEIGHT, justifyContent: 'center' }}>
                  {lightenAction(item.action)}
                </View>
              </View>
              {item.caption !== undefined && (
                <AppText
                  variant="caption"
                  numberOfLines={1}
                  style={{ color: alpha(WHITE, 0.72), maxWidth: '85%' }}
                >
                  {item.caption}
                </AppText>
              )}
              {isFront && (
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    start: 16,
                    end: 16,
                    bottom: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 30,
                      borderRadius: 6,
                      backgroundImage: `linear-gradient(135deg, ${lighten(theme.colors.warning.light, 0.5)}, ${darken(theme.colors.warning.main, 0.15)})`,
                      borderWidth: 1,
                      borderColor: alpha(BLACK, 0.25),
                    }}
                  />
                  {mark}
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    );
  }
);

CardStack.displayName = 'CardStack';
