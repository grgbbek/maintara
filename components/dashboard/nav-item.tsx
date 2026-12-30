'use client'

import { NavActions } from '@/components/dashboard/nav-actions'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { SidebarItem } from '@/types/sidebar'
import { ChevronRightIcon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export function isPathActive(pathname: string, url?: string) {
  if (!url || url === '#') return false
  if (url === '/') return pathname === '/'
  return pathname === url || pathname.startsWith(`${url}/`)
}

type Props = { item: SidebarItem; pathname: string }

export function NavItem(props: Props) {
  return props.item.items?.length ? (
    <ParentItem {...props} />
  ) : (
    <SingleItem {...props} />
  )
}

function SingleItem({ item, pathname }: Props) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={item.title}
        isActive={isPathActive(pathname, item.url)}
        render={<Link href={item.url ?? '#'} />}
      >
        {item.icon}
        <span>{item.title}</span>
      </SidebarMenuButton>
      <NavActions item={item} />
    </SidebarMenuItem>
  )
}

function ParentItem({ item, pathname }: Props) {
  const { state, isMobile } = useSidebar()
  const hasActiveChild = !!item.items?.some(sub =>
    isPathActive(pathname, sub.url),
  )

  const [open, setOpen] = useState(hasActiveChild)
  const [wasActive, setWasActive] = useState(hasActiveChild)
  // Open the group when navigation lands on one of its children
  if (hasActiveChild !== wasActive) {
    setWasActive(hasActiveChild)
    if (hasActiveChild) setOpen(true)
  }

  // Icon-only sidebar: the sub menu is hidden, so show children in a dropdown
  if (state === 'collapsed' && !isMobile) {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                tooltip={item.title}
                isActive={hasActiveChild}
              />
            }
          >
            {item.icon}
            <span>{item.title}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="start"
            className="w-fit min-w-44"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>{item.title}</DropdownMenuLabel>
              {item.items?.map(sub => (
                <DropdownMenuItem
                  key={sub.title}
                  render={<Link href={sub.url} />}
                >
                  {sub.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    )
  }

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="group/collapsible"
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger render={<SidebarMenuButton tooltip={item.title} />}>
        {item.icon}
        <span>{item.title}</span>
        <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
      </CollapsibleTrigger>
      <NavActions item={item} />
      <CollapsibleContent>
        <SidebarMenuSub>
          {item.items?.map(sub => (
            <SidebarMenuSubItem key={sub.title}>
              <SidebarMenuSubButton
                isActive={isPathActive(pathname, sub.url)}
                render={<Link href={sub.url} />}
              >
                <span>{sub.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}
