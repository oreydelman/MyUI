import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';

import { Column } from '../layout';
import { AppText } from '../primitives/AppText';
import { Button, type ButtonProps } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import type { NativeTheme } from '../theme/createNativeTheme';
import { type DroppedFile, useFileDropTarget } from './useFileDropTarget';

export interface EmptyStateAction {
  label: string;
  onPress: () => void;
  /** Defaults to `contained`. Use `outlined` to go back from a filtered view. */
  variant?: ButtonProps['variant'];
  icon?: IconSource;
  /** Extra props of the button, e.g. a `testID` for a guided tour. */
  buttonProps?: Omit<ButtonProps, 'onPress' | 'variant' | 'icon' | 'label'>;
}

export interface EmptyStateProps extends Omit<ViewProps, 'children'> {
  /** Left out for a compact panel that is only words and a button. */
  icon?: IconSource;
  /** Say what is missing. */
  title: string;
  /** Say what the thing is for and what to do next. */
  description?: string;
  action?: EmptyStateAction;
  /** For "nothing matches your filter": greys the icon. */
  isMuted?: boolean;
  /** `page` is a dashed card; `inline` sits inside an existing card. */
  variant?: 'page' | 'inline';
  /** `start` aligns a compact invitation to the start edge, such as one that sits beside a card. */
  align?: 'center' | 'start';
  /** Extra content under the action, or a custom action instead of `action`. */
  children?: ReactNode;
  /**
   * Makes the whole panel a drop area for files, with `FileDropZone`'s dashed outline and
   * highlight. Computer browsers only: on a phone it is ignored.
   */
  onDropFiles?: (files: DroppedFile[]) => void;
}

/**
 * What a data region shows when it has nothing: icon, explanation and one next step.
 *
 * @example
 * <EmptyState icon="list-outline" title="No tasks yet"
 *   description="Add your first task so everyone sees what's due."
 *   action={{ label: 'Add task', onPress: openCreate }} />
 */
export const EmptyState = ({
  icon,
  title,
  description,
  action,
  isMuted = false,
  variant = 'page',
  align = 'center',
  children,
  onDropFiles,
  style,
  ...props
}: EmptyStateProps) => {
  const theme = useTheme();
  const drop = useFileDropTarget(onDropFiles);
  const dropStyle = drop.canDrop ? getDropStyle(theme, drop.isOver) : undefined;
  const isPage = variant === 'page';
  const isStart = align === 'start';

  const content = (
    <Column spacing={isPage ? 2 : 1.5} alignItems={isStart ? 'flex-start' : 'center'}>
      {icon === undefined ? null : isPage ? (
        <View style={[styles.halo, { backgroundColor: theme.colors.action.hover }]}>
          <Icon icon={icon} size={32} color={isMuted ? 'text.secondary' : 'primary'} />
        </View>
      ) : (
        <Icon icon={icon} size={40} color="text.secondary" />
      )}
      <AppText
        variant={isPage ? 'h6' : 'subtitle1'}
        weight="semibold"
        align={isStart ? 'auto' : 'center'}
      >
        {title}
      </AppText>
      {description !== undefined && (
        <AppText
          variant="body2"
          color="text.secondary"
          align={isStart ? 'auto' : 'center'}
          style={styles.description}
        >
          {description}
        </AppText>
      )}
      {action && (
        <Button
          {...action.buttonProps}
          variant={action.variant ?? 'contained'}
          icon={action.icon}
          label={action.label}
          onPress={action.onPress}
        />
      )}
      {children}
    </Column>
  );

  if (!isPage) {
    return (
      <View
        {...props}
        ref={drop.ref}
        style={[styles.inline, { paddingVertical: theme.spacing(3) }, dropStyle, style]}
      >
        {content}
      </View>
    );
  }

  return (
    <Card
      {...props}
      ref={drop.ref}
      style={[
        styles.page,
        {
          borderRadius: theme.radius.control,
          ...(isStart
            ? { paddingVertical: theme.spacing(3), paddingHorizontal: theme.spacing(2.5) }
            : { paddingVertical: theme.spacing(5), paddingHorizontal: theme.spacing(3) }),
        },
        dropStyle,
        style,
      ]}
    >
      {content}
    </Card>
  );
};

/** The same outline and highlight as `FileDropZone`, so a drop area always looks like one. */
const getDropStyle = (theme: NativeTheme, isOver: boolean): ViewStyle => ({
  borderWidth: 2,
  borderStyle: 'dashed',
  borderRadius: theme.radius.control,
  borderColor: isOver ? theme.colors.primary.main : theme.colors.divider,
  ...(isOver && { backgroundColor: alpha(theme.colors.primary.main, 0.1) }),
});

const styles = StyleSheet.create({
  halo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  description: { maxWidth: 480 },
  inline: { flexGrow: 1, justifyContent: 'center' },
  page: { borderStyle: 'dashed', boxShadow: 'none', flexShrink: 0 },
});
