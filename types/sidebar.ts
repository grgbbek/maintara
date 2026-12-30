export type SidebarActionId = 'share-project' | 'delete-project'

export type SidebarAction = {
  label: string
  icon?: React.ReactNode
  variant?: 'default' | 'destructive'
  separatorBefore?: boolean
} & (
  | { href: string; id?: never } // navigation
  | { id: SidebarActionId; href?: never } // runs code
)

export type SidebarSubItem = {
  title: string
  url: string
}

export type SidebarItem = {
  title: string
  url?: string // not needed on items that only expand
  icon?: React.ReactNode
  items?: SidebarSubItem[] // makes it collapsible
  actions?: SidebarAction[] // adds the "..." dropdown
  inMore?: boolean // hidden until "More" is clicked
}

export type SidebarSection = {
  label: string
  items: SidebarItem[]
  hideWhenCollapsed?: boolean
}
