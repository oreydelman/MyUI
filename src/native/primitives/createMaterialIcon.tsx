import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';

import type { IconSource } from './Icon';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

/** An icon from the Material set, which the web version and Lyra use. */
export const createMaterialIcon = (name: MaterialIconName): IconSource => {
  const MaterialIcon = ({ color, size }: { color: string; size: number }) => (
    <MaterialIcons name={name} size={size} color={color} />
  );

  return MaterialIcon;
};
