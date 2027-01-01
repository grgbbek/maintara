'use client'

import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { LayoutGrid, List } from 'lucide-react'

export type DataView = 'table' | 'card'

const VIEWS = [
  { value: 'table', label: 'Table view', Icon: List },
  { value: 'card', label: 'Card view', Icon: LayoutGrid },
] as const

export function DataTableViewSwitcher({
  view,
  onViewChange,
}: {
  view: DataView
  onViewChange: (view: DataView) => void
}) {
  return (
    <ButtonGroup aria-label="View">
      {VIEWS.map(({ value, label, Icon }) => (
        <Button
          key={value}
          variant={view === value ? 'secondary' : 'outline'}
          size="icon"
          className="size-8"
          aria-pressed={view === value}
          aria-label={label}
          onClick={() => onViewChange(value)}
        >
          <Icon />
        </Button>
      ))}
    </ButtonGroup>
  )
}
