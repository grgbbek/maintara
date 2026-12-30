'use client'

import { isPathActive, NavItem } from '@/components/dashboard/nav-item'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { SidebarItem, SidebarSection } from '@/types/sidebar'
import { ChevronUpIcon, MoreHorizontalIcon } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const isItemActive = (pathname: string, item: SidebarItem) =>
  isPathActive(pathname, item.url) ||
  !!item.items?.some(sub => isPathActive(pathname, sub.url))

export function NavGroup({ label, items, hideWhenCollapsed }: SidebarSection) {
  const pathname = usePathname()
  const [expanded, setExpanded] = useState(false)

  const hasHidden = items.some(item => item.inMore)

  const visible = items.filter(
    item => expanded || !item.inMore || isItemActive(pathname, item),
  )

  return (
    <SidebarGroup
      className={
        hideWhenCollapsed ? 'group-data-[collapsible=icon]:hidden' : undefined
      }
    >
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {visible.map(item => (
          <NavItem key={item.title} item={item} pathname={pathname} />
        ))}
        {hasHidden && (
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={expanded ? 'Less' : 'More'}
              aria-expanded={expanded}
              className="text-sidebar-foreground/70"
              onClick={() => setExpanded(value => !value)}
            >
              {expanded ? <ChevronUpIcon /> : <MoreHorizontalIcon />}
              <span>{expanded ? 'Less' : 'More'}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}
      </SidebarMenu>
    </SidebarGroup>
  )
}
