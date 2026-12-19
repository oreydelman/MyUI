import { type ComponentRef, forwardRef, useState } from 'react';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { metricChipTint } from '../../core/theme/tokens';
import { AppDialog, DialogContent } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { resolveThemeColor, type ThemeColor } from '../theme/createNativeTheme';
import { isolateLtr } from './bidi';

export interface MetricChipProps extends Omit<ViewProps, 'children'> {
  label: string | number;
  color?: ThemeColor;
  icon?: IconSource;
  /** Explanation. Opens on tap, or on long press when the chip has its own `onPress`. */
  tooltip?: string;
  /** Keep numbers and signs left-to-right inside RTL text. */
  isLtr?: boolean;
  onPress?: () => void;
}

/**
 * A small tinted badge for a status or a figure. Pressable when given `onPress` or `tooltip`.
 *
 * @example
 * <MetricChip label="+12%" color="success" icon="trending-up" tooltip="vs last week" isLtr />
 */
export const MetricChip = forwardRef<ComponentRef<typeof View>, MetricChipProps>(
  ({ label, color = 'primary', icon, tooltip, isLtr = false, onPress, style, ...props }, ref) => {
    const theme = useTheme();
    const [isExplaining, setIsExplaining] = useState(false);
    const resolved = resolveThemeColor(theme, color);
    const explain = () => setIsExplaining(true);

    const renderChip = (isPressed: boolean) => (
      <View
        style={[
          styles.chip,
          {
            gap: theme.spacing(0.5),
            paddingHorizontal: theme.spacing(1),
            borderRadius: theme.radius.pill,
            backgroundColor: alpha(resolved, isPressed ? 0.2 : metricChipTint),
          },
        ]}
      >
        {icon && <Icon icon={icon} size={14} color={resolved} />}
        <AppText
          variant="caption"
          weight="bold"
          color={resolved}
          numberOfLines={1}
          style={styles.label}
        >
          {isLtr ? isolateLtr(label) : label}
        </AppText>
      </View>
    );

    if (!onPress && !tooltip) {
      return (
        <View ref={ref} {...props} style={[styles.root, style]}>
          {renderChip(false)}
        </View>
      );
    }

    return (
      <>
        <Pressable
          ref={ref}
          accessibilityRole="button"
          accessibilityLabel={String(label)}
          accessibilityHint={tooltip}
          {...props}
          onPress={event => {
            event?.stopPropagation?.();
            (onPress ?? explain)();
          }}
          onLongPress={onPress && tooltip ? explain : undefined}
          style={[
            styles.root,
            styles.target,
            { minHeight: theme.sizes.touchTarget, minWidth: theme.sizes.touchTarget },
            style,
          ]}
        >
          {({ pressed }) => renderChip(pressed)}
        </Pressable>
        {isExplaining && tooltip !== undefined && (
          <AppDialog
            isOpen
            closeDialog={() => setIsExplaining(false)}
            title={String(label)}
            forceDialog
          >
            <DialogContent>
              <AppText variant="body2">{tooltip}</AppText>
            </DialogContent>
          </AppDialog>
        )}
      </>
    );
  }
);

MetricChip.displayName = 'MetricChip';

const styles = StyleSheet.create({
  root: { maxWidth: '100%', alignSelf: 'flex-start' },
  target: { justifyContent: 'center', alignItems: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', minHeight: 22, maxWidth: '100%' },
  label: { flexShrink: 1 },
});
