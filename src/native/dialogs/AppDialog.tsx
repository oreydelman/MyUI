import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { dialogCloseColor } from '../../core/theme/tokens';
import { useIsSmallScreen } from '../hooks/breakpoints';
import { useBackLayer } from '../hooks/useBackLayer';
import { useInsets } from '../hooks/useInsets';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import type { ThemeColor } from '../theme/createNativeTheme';
import { getDirectionProps } from '../theme/directionProps';

export interface BaseDialogProps {
  isOpen: boolean;
  closeDialog: () => void;
}

export interface AppDialogProps extends BaseDialogProps {
  /** Shown in the dialog variant. The bottom sheet uses it as its accessible name only. */
  title: string;
  titleIcon?: IconSource;
  titleIconColor?: ThemeColor;
  children: ReactNode;
  /** Stay a centered dialog on phones too. Use it for every confirmation. */
  forceDialog?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

const MAX_WIDTHS = { xs: 444, sm: 600, md: 900 } as const;
const SHEET_OFFSET = 320;

const DialogVariantContext = createContext<'sheet' | 'dialog'>('dialog');

/** Which shape the surrounding `AppDialog` took. */
export const useDialogVariant = () => useContext(DialogVariantContext);

/**
 * The body of an `AppDialog`. It scrolls when it is taller than the screen.
 *
 * @example
 * <DialogContent><AppText>Body</AppText></DialogContent>
 */
export const DialogContent = ({ style, ...props }: ViewProps) => {
  const theme = useTheme();

  return (
    <ScrollView style={styles.shrink} keyboardShouldPersistTaps="handled">
      <View
        {...props}
        style={[{ gap: theme.spacing(2), paddingVertical: theme.spacing(1) }, style]}
      />
    </ScrollView>
  );
};

/**
 * The buttons of an `AppDialog`, ordered cancel then primary. In a sheet they split the width and
 * the primary one is twice as wide.
 *
 * @example
 * <DialogActions><Button variant="outlined" label="Cancel" /><Button label="Save" /></DialogActions>
 */
export const DialogActions = ({ style, ...props }: ViewProps) => {
  const theme = useTheme();

  return (
    <View
      {...props}
      style={[styles.actions, { gap: theme.spacing(1), paddingTop: theme.spacing(1.5) }, style]}
    />
  );
};

/**
 * Layout style for a button placed in `DialogActions`.
 *
 * @example
 * <Button label="Save" style={useDialogActionStyle(true)} />
 */
export const useDialogActionStyle = (isPrimary: boolean): ViewStyle | undefined =>
  useDialogVariant() === 'sheet' ? { flex: isPrimary ? 2 : 1 } : undefined;

const SheetEntrance = ({ children }: { children: ReactNode }) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [offset] = useState(() => new Animated.Value(SHEET_OFFSET));

  useEffect(() => {
    if (reduceMotion) {
      offset.setValue(0);

      return;
    }

    const animation = Animated.timing(offset, {
      toValue: 0,
      duration: theme.duration.base,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [offset, reduceMotion, theme.duration.base]);

  return (
    <Animated.View style={[styles.sheetFrame, { transform: [{ translateY: offset }] }]}>
      {children}
    </Animated.View>
  );
};

/**
 * The app's dialog: a bottom sheet below 900 points, centered above. Render it only while open.
 *
 * @example
 * {isOpen && (
 *   <AppDialog isOpen closeDialog={close} title="Share list">
 *     <DialogContent>…</DialogContent>
 *   </AppDialog>
 * )}
 */
export const AppDialog = ({
  isOpen,
  closeDialog,
  title,
  titleIcon,
  titleIconColor = 'error',
  children,
  forceDialog = false,
  maxWidth = 'xs',
  style,
}: AppDialogProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const insets = useInsets();
  const reduceMotion = useReducedMotion();
  const isSheet = useIsSmallScreen() && !forceDialog;

  useBackLayer(isOpen, closeDialog, { native: false });
  const direction = getDirectionProps(theme.direction);
  const surface = {
    backgroundColor: theme.colors.background.paper,
    borderColor: theme.colors.divider,
    borderWidth: 1,
    boxShadow: theme.shadows[3],
  };

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={closeDialog}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        {...direction.webProps}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[
          styles.fill,
          direction.directionStyle,
          isSheet ? styles.sheetPosition : [styles.dialogPosition, { padding: theme.spacing(2) }],
        ]}
      >
        <Pressable
          testID="dialog-backdrop"
          accessibilityLabel={labels.close}
          onPress={closeDialog}
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.backdrop }]}
        />
        <DialogVariantContext.Provider value={isSheet ? 'sheet' : 'dialog'}>
          {isSheet ? (
            <SheetEntrance>
              <View
                testID="bottom-sheet"
                accessibilityViewIsModal
                accessibilityLabel={title}
                style={[
                  surface,
                  styles.sheet,
                  {
                    borderTopLeftRadius: theme.radius.dialog,
                    borderTopRightRadius: theme.radius.dialog,
                    paddingHorizontal: theme.spacing(2),
                    paddingBottom: theme.spacing(2) + insets.bottom,
                  },
                  style,
                ]}
              >
                <View
                  style={[
                    styles.handle,
                    { backgroundColor: theme.colors.divider, marginBottom: theme.spacing(2) },
                  ]}
                />
                {children}
              </View>
            </SheetEntrance>
          ) : (
            <View
              testID="dialog"
              accessibilityViewIsModal
              style={[
                surface,
                styles.dialog,
                {
                  maxWidth: MAX_WIDTHS[maxWidth],
                  borderRadius: theme.radius.row,
                  padding: theme.spacing(2),
                },
                style,
              ]}
            >
              <View style={[styles.header, { gap: theme.spacing(1) }]}>
                {titleIcon && <Icon icon={titleIcon} size={26} color={titleIconColor} />}
                <AppText variant="h6" accessibilityRole="header" style={styles.title}>
                  {title}
                </AppText>
                <IconButton
                  icon="close"
                  label={labels.close}
                  onPress={closeDialog}
                  color={dialogCloseColor}
                />
              </View>
              {children}
            </View>
          )}
        </DialogVariantContext.Provider>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  sheetPosition: { justifyContent: 'flex-end' },
  dialogPosition: { justifyContent: 'center', alignItems: 'center' },
  // The cap sits on the frame, measured against the screen. On the sheet itself it was a share of
  // the sheet's own height on the web: the last 8% was cut and a strip of the page showed below.
  sheetFrame: { flexShrink: 1, maxHeight: '92%' },
  sheet: { width: '100%', flexShrink: 1 },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  dialog: { width: '100%', maxHeight: '92%' },
  header: { flexDirection: 'row', alignItems: 'flex-end' },
  title: { flex: 1 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
});
