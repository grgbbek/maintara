import { AppSidebar } from '@/components/dashboard/app-sidebar'
import { DashboardBreadcrumb } from '@/components/dashboard/breadcrumb'
import { ThemeToggler } from '@/components/dashboard/theme-toggler'
import { Providers } from '@/components/providers/providers'
import { Separator } from '@/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Providers>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex flex-1 items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-vertical:h-4 data-vertical:self-auto"
              />
              <div className="flex flex-1 flex-row items-center justify-between">
                <Suspense>
                  <DashboardBreadcrumb />
                </Suspense>
                <ThemeToggler />
              </div>
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <Suspense fallback={<p>Loading...</p>}>
              <AuthGate>{children}</AuthGate>
            </Suspense>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </Providers>
  )
}

async function AuthGate({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/login')
  return children
}
