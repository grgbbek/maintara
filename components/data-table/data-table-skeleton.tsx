import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type DataTableSkeletonProps = {
  columnCount?: number
  rowCount?: number
  selectable?: boolean
  rowActions?: boolean
}

export function DataTableSkeleton({
  columnCount = 5,
  rowCount = 10,
  selectable = true,
  rowActions = true,
}: DataTableSkeletonProps) {
  const columns = Array.from({ length: columnCount }, (_, i) => i)
  const rows = Array.from({ length: rowCount }, (_, i) => i)

  return (
    <div role="status" aria-label="Loading table">
      <div aria-hidden="true">
        <div className="flex items-center justify-between gap-4 py-4">
          <Skeleton className="h-8 w-full max-w-sm" />
          <div className="flex items-center gap-4">
            <Skeleton className="hidden h-8 w-24 lg:block" />
            {selectable && <Skeleton className="h-8 w-20" />}
            <Skeleton className="h-8 w-24" />
          </div>
        </div>

        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead className="w-px">
                    <Skeleton className="size-4" />
                  </TableHead>
                )}
                {columns.map(column => (
                  <TableHead key={column}>
                    <Skeleton className="h-4 w-20" />
                  </TableHead>
                ))}
                {rowActions && <TableHead className="w-px" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(row => (
                <TableRow key={row}>
                  {selectable && (
                    <TableCell className="w-px">
                      <Skeleton className="size-4" />
                    </TableCell>
                  )}
                  {columns.map(column => (
                    <TableCell key={column}>
                      <Skeleton className="h-4 w-full min-w-16 max-w-40" />
                    </TableCell>
                  ))}
                  {rowActions && (
                    <TableCell className="w-px">
                      <Skeleton className="size-8" />
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between px-2 py-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-64" />
        </div>
      </div>
    </div>
  )
}
