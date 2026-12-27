import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { useReducedMotion } from 'framer-motion';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { duration, easing, media, radius } from '../../theme/tokens';
import { findActiveItem, isCollapsibleSection, type NavSection } from '../navigation';
import { getActiveRowTop } from './highlight';
import { SectionTitleToggle } from './SectionTitleToggle';
import { useSidebar } from './SidebarContext';
import { SidebarNavButton } from './SidebarNavButton';
import { getDividerStyle, getHeaderStyle, getHighlightStyle, getRowStyle } from './styles';

interface CollapsibleGroupProps {
  section: NavSection;
  hasActiveItem: boolean;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsibleGroup = ({
  section,
  hasActiveItem,
  isOpen,
  onToggle,
  children,
}: CollapsibleGroupProps) => {
  const { expanded } = useSidebar();
  const lastItemRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const Icon = section.icon;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    // Also on first paint: the active item can be below the fold of a short window.

    const timer = window.setTimeout(() => {
      lastItemRef.current?.scrollIntoView?.({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }, duration.slow + 20);

    return () => window.clearTimeout(timer);
  }, [isOpen, shouldReduceMotion]);

  return (
    <li>
      <List disablePadding>
        {expanded &&
          (Icon ? (
            <ListItem sx={getRowStyle('desktop')}>
              <ListItemButton
                aria-expanded={isOpen}
                onClick={onToggle}
                sx={{
                  borderRadius: radius.row,
                  height: '100%',
                  color: hasActiveItem ? 'primary.main' : 'text.primary',
                  transition: `color ${duration.base}ms ${easing.standard}`,
                }}
              >
                <ListItemIcon sx={{ minWidth: 24, mr: 1 }}>
                  <Icon color={hasActiveItem ? 'primary' : 'inherit'} />
                </ListItemIcon>
                <ListItemText primary={section.title} slotProps={{ primary: { noWrap: true } }} />
                <ExpandMoreIcon
                  sx={{
                    transform: isOpen ? 'rotate(180deg)' : 'none',
                    transition: `transform ${duration.base}ms ${easing.standard}`,
                    [media.reducedMotion]: { transition: 'none' },
                  }}
                />
              </ListItemButton>
            </ListItem>
          ) : (
            <li>
              <SectionTitleToggle title={section.title!} isOpen={isOpen} onToggle={onToggle} />
            </li>
          ))}
        <Collapse in={isOpen || !expanded} timeout="auto" unmountOnExit>
          <List disablePadding>
            {children}
            <Box ref={lastItemRef} sx={{ height: 0 }} aria-hidden />
          </List>
        </Collapse>
      </List>
    </li>
  );
};

/** Groups start closed and open by themselves when the current page is one of their items. */
const useGroupToggles = (activeGroupId: string | undefined, pathname: string) => {
  const [openIds, setOpenIds] = useState<string[]>(activeGroupId ? [activeGroupId] : []);

  useEffect(() => {
    if (activeGroupId) {
      setOpenIds(ids => (ids.includes(activeGroupId) ? ids : [...ids, activeGroupId]));
    }
  }, [activeGroupId, pathname]);

  const toggle = (id: string) =>
    setOpenIds(ids => (ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]));

  return { isToggledOpen: (id: string) => openIds.includes(id), toggle };
};

export const DesktopNavigation = ({ sections }: { sections: NavSection[] }) => {
  const { pathname } = useLocation();
  const { expanded } = useSidebar();
  const activeItem = findActiveItem(
    sections.flatMap(section => section.items),
    pathname
  );
  const hasActive = (section: NavSection) =>
    activeItem !== undefined && section.items.includes(activeItem);
  const { isToggledOpen, toggle } = useGroupToggles(
    sections.find(section => isCollapsibleSection(section) && hasActive(section))?.id,
    pathname
  );

  // The collapsed sidebar has no toggle rows, so every section shows its items there.
  const activeRowTop = getActiveRowTop({
    sections,
    variant: 'desktop',
    expanded,
    isSectionOpen: section =>
      !expanded || !isCollapsibleSection(section) || isToggledOpen(section.id),
    activeItem,
  });

  const renderItems = (section: NavSection) =>
    section.items.map(item => (
      <SidebarNavButton
        key={item.route}
        item={item}
        isActive={item === activeItem}
        isNested={isCollapsibleSection(section) && section.icon !== undefined}
      />
    ));

  return (
    <Box sx={{ position: 'relative' }}>
      <Box aria-hidden sx={getHighlightStyle(activeRowTop, 'desktop')} />
      <List sx={{ position: 'relative', zIndex: 1 }}>
        {sections.map((section, index) => (
          <Fragment key={section.id}>
            {!expanded && index > 0 && <Divider component="li" sx={getDividerStyle()} />}
            {isCollapsibleSection(section) ? (
              <CollapsibleGroup
                section={section}
                hasActiveItem={hasActive(section)}
                isOpen={isToggledOpen(section.id)}
                onToggle={() => toggle(section.id)}
              >
                {renderItems(section)}
              </CollapsibleGroup>
            ) : (
              <>
                {expanded && section.title && (
                  <Typography
                    component="li"
                    variant="caption"
                    fontWeight={600}
                    color="text.secondary"
                    noWrap
                    sx={getHeaderStyle()}
                  >
                    {section.title}
                  </Typography>
                )}
                {renderItems(section)}
              </>
            )}
          </Fragment>
        ))}
      </List>
    </Box>
  );
};
