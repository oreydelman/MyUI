import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import List from '@mui/material/List';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

import { findActiveItem, type NavSection } from '../navigation';
import { getActiveRowTop } from './highlight';
import { SectionTitleToggle } from './SectionTitleToggle';
import { SidebarNavButton } from './SidebarNavButton';
import { getHighlightStyle } from './styles';

const readCollapsed = (storageKey: string): string[] => {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');

    return Array.isArray(stored) ? (stored as string[]) : [];
  } catch {
    return [];
  }
};

// Sections start expanded; only the ones the user collapsed are remembered.
const useCollapsedSections = (storageKey: string) => {
  const [collapsed, setCollapsed] = useState(() => readCollapsed(storageKey));

  const toggle = (id: string) => {
    const next = collapsed.includes(id)
      ? collapsed.filter(other => other !== id)
      : [...collapsed, id];

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Without storage the choice lasts until reload.
    }

    setCollapsed(next);
  };

  return { isOpen: (id: string) => !collapsed.includes(id), toggle };
};

interface DrawerNavigationProps {
  sections: NavSection[];
  storageKey: string;
}

export const DrawerNavigation = ({ sections, storageKey }: DrawerNavigationProps) => {
  const { pathname } = useLocation();
  const { isOpen, toggle } = useCollapsedSections(storageKey);
  const activeItem = findActiveItem(
    sections.flatMap(section => section.items),
    pathname
  );
  const isSectionOpen = (section: NavSection) => !section.title || isOpen(section.id);
  const activeRowTop = getActiveRowTop({
    sections,
    variant: 'drawer',
    expanded: true,
    isSectionOpen,
    activeItem,
  });

  const renderItems = (section: NavSection) =>
    section.items.map(item => (
      <SidebarNavButton key={item.route} item={item} isActive={item === activeItem} />
    ));

  return (
    <Box sx={{ position: 'relative' }}>
      <Box aria-hidden sx={getHighlightStyle(activeRowTop, 'drawer')} />
      <List sx={{ position: 'relative', zIndex: 1 }}>
        {sections.map(section =>
          section.title ? (
            <li key={section.id}>
              <SectionTitleToggle
                title={section.title}
                isOpen={isOpen(section.id)}
                onToggle={() => toggle(section.id)}
              />
              <Collapse in={isOpen(section.id)} unmountOnExit>
                <List disablePadding>{renderItems(section)}</List>
              </Collapse>
            </li>
          ) : (
            <li key={section.id}>
              <List disablePadding>{renderItems(section)}</List>
            </li>
          )
        )}
      </List>
    </Box>
  );
};
