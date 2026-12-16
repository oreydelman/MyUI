// Used only to build this package without installing Expo. Apps resolve the real module and types.
declare module '@expo/vector-icons/Ionicons' {
  import type { ComponentType } from 'react';

  const Ionicons: ComponentType<{ name: string; size?: number; color?: string }>;
  export default Ionicons;
}

declare module '@expo/vector-icons/MaterialIcons' {
  import type { ComponentType } from 'react';

  const MaterialIcons: ComponentType<{ name: string; size?: number; color?: string }>;
  export default MaterialIcons;
}
