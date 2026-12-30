'use client'

import { getBreadcrumbTitle } from '@/actions/breadcrumb'
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SIDEBAR_DATA } from '@/constants/sidebar'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

// Labels for pages that are not in the sidebar, or to override a sidebar title
const EXTRA_LABELS: Record<string, string> = {
  '/posts/new': 'New post',
}

const labels = new Map<string, string>()
const pages = new Set<string>(Object.keys(EXTRA_LABELS)) // paths safe to link to

for (const item of SIDEBAR_DATA.sections.flatMap(section => section.items)) {
  if (item.url) {
    labels.set(item.url, item.title)
    pages.add(item.url)
  }
  for (const sub of item.items ?? []) {
    labels.set(sub.url, sub.title)
    pages.add(sub.url)
    // A parent without a url (Playground) still names its path segment
    const parent = sub.url.slice(0, sub.url.lastIndexOf('/'))
    if (!item.url && parent) labels.set(parent, item.title)
  }
}
for (const [path, label] of Object.entries(EXTRA_LABELS))
  labels.set(path, label)

// "data-fetching" -> "Data fetching"
function formatSegment(segment: string) {
  const text = decodeURIComponent(segment).replace(/-/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Numbers, UUIDs, Mongo ObjectIds, and long random ids (cuid, nanoid)
const ID_PATTERN =
  /^(\d+|[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}|[0-9a-f]{24}|(?=.*\d)\w{20,})$/i

type Crumb = { href: string; label: string; linkable: boolean }

// Longer trails collapse to: first > ... > last
const MAX_VISIBLE = 3

// Cuts long labels with "..."
const TRUNCATE = 'block max-w-40 truncate md:max-w-64'

function CollapsedCrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center rounded-sm hover:text-foreground">
        <BreadcrumbEllipsis />
        <span className="sr-only">Show hidden pages</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-fit min-w-40">
        {crumbs.map(crumb =>
          crumb.linkable ? (
            <DropdownMenuItem
              key={crumb.href}
              render={<Link href={crumb.href} />}
            >
              <span className="max-w-60 truncate">{crumb.label}</span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem key={crumb.href} disabled>
              <span className="max-w-60 truncate">{crumb.label}</span>
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DashboardBreadcrumb() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)
  const [section, id] = segments

  // path -> title of the items fetched so far
  const [titles, setTitles] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!id || id === 'new') return

    getBreadcrumbTitle(section, id)
      .then(title => {
        if (title) {
          setTitles(prev => ({ ...prev, [`/${section}/${id}`]: title }))
        }
      })
      .catch(() => {}) // keeps showing "Details"
  }, [pathname, section, id])

  const crumbs: Crumb[] = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join('/')}`
    const title = titles[href]
    const fallback = ID_PATTERN.test(segment)
      ? 'Details'
      : formatSegment(segment)
    return {
      href,
      label: title ?? labels.get(href) ?? fallback,
      linkable: pages.has(href) || title !== undefined,
    }
  })

  const collapsed = crumbs.length > MAX_VISIBLE
  const visible = collapsed ? [crumbs[0], crumbs[crumbs.length - 1]] : crumbs

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {visible.map((crumb, index) => {
          const isLast = index === visible.length - 1
          return (
            <React.Fragment key={crumb.href}>
              <BreadcrumbItem
                className={isLast ? 'min-w-0' : 'hidden md:block'}
              >
                {isLast ? (
                  <BreadcrumbPage className={TRUNCATE} title={crumb.label}>
                    {crumb.label}
                  </BreadcrumbPage>
                ) : crumb.linkable ? (
                  <BreadcrumbLink
                    className={TRUNCATE}
                    title={crumb.label}
                    render={<Link href={crumb.href} />}
                  >
                    {crumb.label}
                  </BreadcrumbLink>
                ) : (
                  <span className={TRUNCATE} title={crumb.label}>
                    {crumb.label}
                  </span>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator className="hidden md:block" />}
              {collapsed && index === 0 && (
                <>
                  <BreadcrumbItem>
                    <CollapsedCrumbs crumbs={crumbs.slice(1, -1)} />
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </>
              )}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
