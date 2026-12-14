import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import { ActionMenu, type ActionMenuItem } from './ActionMenu';
import { Avatar } from './Avatar';

export interface AccountMenuProps {
  name: string;
  /** A short tag under the name, such as a plan. Hidden when compact. */
  badge?: string;
  /** Shown at the top of the menu, under "Signed in as". */
  email?: string;
  photoUri?: string | null;
  items: ActionMenuItem[];
  /** Avatar only, e.g. in a collapsed sidebar. */
  isCompact?: boolean;
}

/**
 * The signed-in user's avatar and name. Opens a menu of account actions.
 *
 * @example
 * <AccountMenu name={user.name} email={user.email} photoUri={user.picture}
 *   items={[{ label: 'Log out', color: 'error', hasDivider: true, onPress: logout }]} />
 */
export const AccountMenu = ({
  name,
  badge,
  email,
  photoUri,
  items,
  isCompact = false,
}: AccountMenuProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={badge === undefined ? name : `${name}, ${badge}`}
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          {
            minHeight: theme.sizes.touchTarget,
            gap: theme.spacing(1.5),
            padding: theme.spacing(1),
            borderRadius: theme.radius.row,
            backgroundColor: pressed ? theme.colors.action.selected : 'transparent',
          },
        ]}
      >
        <Avatar
          uri={photoUri}
          name={name}
          isHighlighted
          style={{ width: theme.sizes.touchTarget, height: theme.sizes.touchTarget }}
        />
        {!isCompact && (
          // The badge sits under the name, so it never takes width the name needs.
          <View style={styles.text}>
            <AppText numberOfLines={1}>{name}</AppText>
            {badge !== undefined && (
              <View
                style={{
                  backgroundColor: theme.colors.primary.main,
                  borderRadius: theme.radius.pill,
                  paddingHorizontal: theme.spacing(1),
                }}
              >
                <AppText
                  variant="caption"
                  weight="semibold"
                  color="primary.contrastText"
                  numberOfLines={1}
                >
                  {badge}
                </AppText>
              </View>
            )}
          </View>
        )}
      </Pressable>
      <ActionMenu
        open={isOpen}
        onClose={() => setIsOpen(false)}
        items={items}
        title={name}
        header={
          email !== undefined ? (
            <View>
              <AppText variant="caption" color="text.disabled">
                {labels.signedInAs}
              </AppText>
              <AppText weight="semibold" color="text.secondary" numberOfLines={1}>
                {email}
              </AppText>
            </View>
          ) : undefined
        }
      />
    </>
  );
};

const styles = StyleSheet.create({
  trigger: { flexDirection: 'row', alignItems: 'center' },
  text: { flexShrink: 1, alignItems: 'flex-start' },
});
