import { type ComponentRef, forwardRef, type ReactNode } from 'react';
import { StyleSheet, type View } from 'react-native';

import { useIsMobile } from '../hooks/breakpoints';
import { Row } from '../layout';
import { AppText } from '../primitives/AppText';
import { Card, type CardProps } from '../primitives/Card';
import { useTheme } from '../theme/AppThemeProvider';

export interface SectionCardProps extends CardProps {
  title: string;
  /** Slot at the end of the header, usually a `ViewAllLink` shown only when there is data. */
  action?: ReactNode;
  children: ReactNode;
}

/**
 * A titled card that holds one section of a screen.
 *
 * @example
 * <SectionCard title="Today" action={<ViewAllLink onPress={openTasks} />}>{rows}</SectionCard>
 */
export const SectionCard = forwardRef<ComponentRef<typeof View>, SectionCardProps>(
  ({ title, action, children, style, ...props }, ref) => {
    const theme = useTheme();
    const isMobile = useIsMobile();

    return (
      <Card
        ref={ref}
        padding={isMobile ? 2 : 2.5}
        {...props}
        style={[{ gap: theme.spacing(2) }, style]}
      >
        <Row alignItems="center" justifyContent="space-between" spacing={2}>
          <AppText variant="h5" accessibilityRole="header" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
          {action}
        </Row>
        {children}
      </Card>
    );
  }
);

SectionCard.displayName = 'SectionCard';

const styles = StyleSheet.create({ title: { flexShrink: 1 } });
