import { type ReactNode, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { getPressTint } from '../theme/color';

export interface ExpandableSectionProps {
  title: string;
  children: ReactNode;
  /** Controls the section from outside. Pair with `onToggle`. */
  isExpanded?: boolean;
  onToggle?: () => void;
  defaultExpanded?: boolean;
}

/**
 * A quiet section header that shows and hides its content.
 *
 * @example
 * <ExpandableSection title="Advanced"><SettingsRow … /></ExpandableSection>
 */
export const ExpandableSection = ({
  title,
  children,
  isExpanded,
  onToggle,
  defaultExpanded = false,
}: ExpandableSectionProps) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
  const expanded = isExpanded ?? ownExpanded;
  const [progress] = useState(() => new Animated.Value(expanded ? 1 : 0));

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: expanded ? 1 : 0,
      duration: reduceMotion ? 0 : theme.duration.base,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [progress, expanded, reduceMotion, theme.duration.base]);

  const toggle = () => {
    setOwnExpanded(!expanded);
    onToggle?.();
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded }}
        onPress={toggle}
        style={({ pressed }) => [
          styles.header,
          {
            minHeight: theme.sizes.touchTarget,
            paddingHorizontal: theme.spacing(2),
            gap: theme.spacing(1),
            borderRadius: theme.radius.row,
            backgroundColor: pressed ? getPressTint(theme) : 'transparent',
          },
        ]}
      >
        <AppText variant="caption" weight="semibold" color="text.secondary" style={styles.title}>
          {title}
        </AppText>
        <Animated.View
          style={{
            transform: [
              {
                rotate: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '180deg'],
                }),
              },
            ],
          }}
        >
          <Icon icon="chevron-down" size={18} color="text.secondary" />
        </Animated.View>
      </Pressable>
      {expanded && <Animated.View style={{ opacity: progress }}>{children}</Animated.View>}
    </>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flexShrink: 1 },
});
