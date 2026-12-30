'use client'

import * as React from 'react'

import { NavGroup } from '@/components/dashboard/nav-group'
import { NavUser } from '@/components/dashboard/nav-user'
import { TeamSwitcher } from '@/components/dashboard/team-switcher'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'
import { SIDEBAR_DATA } from '@/constants/sidebar'
import { authClient } from '@/lib/auth-client'

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session, isPending } = authClient.useSession()

  if (!isPending && !session) return null

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={SIDEBAR_DATA.teams} />
      </SidebarHeader>
      <SidebarContent>
        <React.Suspense>
          {SIDEBAR_DATA.sections.map(section => (
            <NavGroup key={section.label} {...section} />
          ))}
        </React.Suspense>
      </SidebarContent>
      <SidebarFooter>
        {session && (
          <NavUser
            user={{
              name: session.user.name,
              email: session.user.email,
              avatar: session.user.image ?? '',
            }}
          />
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
