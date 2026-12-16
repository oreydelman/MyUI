import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';

import type { IconSource } from '../primitives/Icon';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

const createMaterialIcon = (name: MaterialIconName): IconSource => {
  const MaterialIcon = ({ color, size }: { color: string; size: number }) => (
    <MaterialIcons name={name} size={size} color={color} />
  );

  return MaterialIcon;
};

// The frame's own controls, from the Material set the web shell and Lyra use.
export const AddIcon = createMaterialIcon('add');
export const BackIcon = createMaterialIcon('arrow-back');
export const CloseIcon = createMaterialIcon('close');
export const CollapseSidebarIcon = createMaterialIcon('keyboard-double-arrow-left');
export const DarkModeIcon = createMaterialIcon('dark-mode');
export const ExpandSidebarIcon = createMaterialIcon('keyboard-double-arrow-right');
export const LightModeIcon = createMaterialIcon('light-mode');
export const MenuIcon = createMaterialIcon('menu');
export const SectionClosedIcon = createMaterialIcon('expand-more');
export const SectionOpenIcon = createMaterialIcon('expand-less');
