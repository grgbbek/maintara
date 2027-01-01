'use client'

import { DataTable } from '@/components/data-table/data-table'
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { USER_COLUMNS } from '@/components/users/columns'
import { UserForm } from '@/components/users/form'
import { useZenstack } from '@/lib/use-zenstack'

const USER_QUERY_ARGS = {
  orderBy: { createdAt: 'desc' as const },
}

export function UsersDataTableClient() {
  const client = useZenstack()
  const { data, isPending, error, refetch } =
    client.user.useFindMany(USER_QUERY_ARGS)
  const deleteMany = client.user.useDeleteMany()

  if (isPending) return <DataTableSkeleton columnCount={6} />
  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-destructive">Could not load user: {error.message}</p>
        <button type="button" onClick={() => refetch()} className="underline">
          Retry
        </button>
      </div>
    )
  }

  return (
    <DataTable
      name="user"
      pluralName="users"
      createLabel="Add"
      columns={USER_COLUMNS}
      data={data}
      getLabel={user => user.name}
      onDelete={async rows => {
        const { count } = await deleteMany.mutateAsync({
          where: { id: { in: rows.map(row => row.id) } },
        })
        return { deleted: count }
      }}
      getExportRow={user => ({
        Title: user.name,
        Email: user.email,
        Created: new Date(user.createdAt).toISOString(),
      })}
      renderForm={({ row, close }) => (
        <UserForm key={row?.id ?? 'new'} user={row} onDone={close} />
      )}
      renderCard={({ row, isSelected, select, actions }) => (
        <Card className={isSelected ? 'ring-2 ring-primary' : undefined}>
          <CardHeader className="flex items-start gap-3">
            {select}
            <CardTitle className="min-w-0 flex-1 wrap-break-word">
              {row.name}
            </CardTitle>
            {actions}
          </CardHeader>
        </Card>
      )}
    />
  )
}
