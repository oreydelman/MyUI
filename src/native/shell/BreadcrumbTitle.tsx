import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Breadcrumb } from '../../core/pageHeader/PageHeaderContext';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';

/**
 * The top bar title, after the pages above it. Those are quiet links; the current page is bold.
 *
 * @example
 * <BreadcrumbTitle title="New bill" breadcrumbs={[{ label: 'Bills', onPress: openBills }]} />
 */
export const BreadcrumbTitle = ({
  title,
  breadcrumbs,
}: {
  title: string;
  breadcrumbs: readonly Breadcrumb[];
}) => {
  const theme = useTheme();

  return (
    <View style={[styles.row, { gap: theme.spacing(1), marginHorizontal: theme.spacing(1) }]}>
      {breadcrumbs.map(crumb => (
        <Fragment key={crumb.label}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={crumb.label}
            onPress={crumb.onPress}
            hitSlop={theme.spacing(1)}
            style={styles.crumb}
          >
            {({ hovered }: { pressed: boolean; hovered?: boolean }) => (
              <AppText
                variant="h6"
                color="text.secondary"
                numberOfLines={1}
                style={hovered ? styles.hovered : undefined}
              >
                {crumb.label}
              </AppText>
            )}
          </Pressable>
          <AppText variant="h6" color="text.secondary" aria-hidden style={styles.crumb}>
            /
          </AppText>
        </Fragment>
      ))}
      <AppText
        variant="h6"
        weight="bold"
        accessibilityRole="header"
        numberOfLines={1}
        style={styles.title}
      >
        {title}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  crumb: { flexShrink: 0 },
  title: { flexShrink: 1 },
  hovered: { textDecorationLine: 'underline' },
});
