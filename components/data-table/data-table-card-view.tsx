'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ReactTable, type RowData } from '@tanstack/react-table'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import { type DataTableFeatures } from './data-table-features'

const BATCH_SIZE = 12

export type CardRenderProps<TData> = {
  row: TData
  isSelected: boolean
  /** Checkbox and row menu. null when the table doesn't have them */
  select: ReactNode
  actions: ReactNode
}

export function DataTableCardView<TData extends RowData>({
  table,
  emptyMessage,
  renderCard,
}: {
  table: ReactTable<DataTableFeatures, TData>
  emptyMessage: string
  renderCard?: (props: CardRenderProps<TData>) => ReactNode
}) {
  const [limit, setLimit] = useState(BATCH_SIZE)
  const sentinel = useRef<HTMLDivElement>(null)
  // Filtered and sorted, but not split into table pages
  const rows = table.getPrePaginatedRowModel().rows
  const hasMore = limit < rows.length

  useEffect(() => {
    if (!hasMore || !sentinel.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setLimit(current => current + BATCH_SIZE)
      },
      { rootMargin: '200px' },
    )
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  }, [hasMore, limit])

  if (rows.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">{emptyMessage}</p>
    )
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.slice(0, limit).map(row => {
          const cells = row.getVisibleCells()
          const select = cells.find(cell => cell.column.id === 'select')
          const actions = cells.find(cell => cell.column.id === 'actions')
          // The first data column is the card title
          const [title, ...fields] = cells.filter(
            cell => cell !== select && cell !== actions,
          )

          if (renderCard) {
            return (
              <div key={row.id} className="grid min-w-0">
                {renderCard({
                  row: row.original,
                  isSelected: row.getIsSelected(),
                  select: select ? <table.FlexRender cell={select} /> : null,
                  actions: actions ? <table.FlexRender cell={actions} /> : null,
                })}
              </div>
            )
          }

          return (
            <Card
              key={row.id}
              className={
                row.getIsSelected() ? 'ring-2 ring-primary' : undefined
              }
            >
              <CardHeader className="flex items-start gap-3">
                {select && <table.FlexRender cell={select} />}
                <div className="min-w-0 flex-1 font-medium wrap-break-word">
                  {title && <table.FlexRender cell={title} />}
                </div>
                {actions && <table.FlexRender cell={actions} />}
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  {fields.map(cell => (
                    <div key={cell.id} className="contents">
                      <dt className="capitalize text-muted-foreground">
                        {cell.column.id.replace(/([a-z])([A-Z])/g, '$1 $2')}
                      </dt>
                      <dd className="min-w-0 truncate">
                        <table.FlexRender cell={cell} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          )
        })}
      </div>
      {hasMore && (
        <div
          ref={sentinel}
          className="py-4 text-center text-sm text-muted-foreground"
        >
          Loading more...
        </div>
      )}
    </>
  )
}
