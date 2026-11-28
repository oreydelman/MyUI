import { type ComponentRef, forwardRef, isValidElement, type ReactElement } from 'react';
import { Image, type ImageSourcePropType, StyleSheet, View, type ViewProps } from 'react-native';

import { Row } from '../layout';
import { AppText } from '../primitives/AppText';

export interface BrandLogoProps extends Omit<ViewProps, 'children'> {
  /** An image URL, a `require()`d image, or an element such as an `Icon`. */
  icon: string | ImageSourcePropType | ReactElement;
  /** The app name. */
  name: string;
  /** Size of an image icon. An element sizes itself. */
  iconSize?: number;
  showWordmark?: boolean;
}

/**
 * App icon plus the wordmark. Use `showWordmark={false}` for the collapsed side panel.
 *
 * @example
 * <BrandLogo icon={require('../assets/logo.png')} name="Home" />
 */
export const BrandLogo = forwardRef<ComponentRef<typeof View>, BrandLogoProps>(
  ({ icon, name, iconSize = 32, showWordmark = true, ...props }, ref) => (
    <Row ref={ref} alignItems="center" spacing={1} {...props}>
      <View
        accessible={!showWordmark}
        accessibilityRole={showWordmark ? undefined : 'image'}
        accessibilityLabel={showWordmark ? undefined : name}
      >
        {isValidElement(icon) ? (
          icon
        ) : (
          <Image
            testID="brand-logo-image"
            source={typeof icon === 'string' ? { uri: icon } : (icon as ImageSourcePropType)}
            resizeMode="contain"
            style={{ width: iconSize, height: iconSize }}
          />
        )}
      </View>
      {showWordmark && (
        <AppText variant="h6" weight="bold" color="primary" numberOfLines={1} style={styles.name}>
          {name}
        </AppText>
      )}
    </Row>
  )
);

BrandLogo.displayName = 'BrandLogo';

const styles = StyleSheet.create({ name: { flexShrink: 1, letterSpacing: -0.4 } });
