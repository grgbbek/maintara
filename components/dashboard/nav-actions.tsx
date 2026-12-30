'use client'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarMenuAction, useSidebar } from '@/components/ui/sidebar'
import { useSidebarActions } from '@/hooks/use-sidebar-actions'
import { SidebarItem } from '@/types/sidebar'
import { MoreHorizontalIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

export function NavActions({ item }: { item: SidebarItem }) {
  const { isMobile } = useSidebar()
  const runAction = useSidebarActions()

  if (!item.actions?.length) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuAction showOnHover className="aria-expanded:bg-muted" />
        }
      >
        <MoreHorizontalIcon />
        <span className="sr-only">More options for {item.title}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-fit min-w-44"
        side={isMobile ? 'bottom' : 'right'}
        align={isMobile ? 'end' : 'start'}
      >
        {item.actions.map(action => (
          <React.Fragment key={action.label}>
            {action.separatorBefore && <DropdownMenuSeparator />}
            <DropdownMenuItem
              variant={action.variant}
              render={action.href ? <Link href={action.href} /> : undefined}
              onClick={() => action.id && runAction(action.id, item)}
            >
              {action.icon}
              <span>{action.label}</span>
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
