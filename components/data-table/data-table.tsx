'use client'

import { ColumnDef, RowData } from '@tanstack/react-table'
import { ReactNode, useState } from 'react'

import {
  ConfirmDeleteDialog,
  DeleteResult,
} from '@/components/confirm-delete-dialog'
import { ExportRow } from '@/components/data-table/data-table-bulk-actions'
import { type DataTableFeatures } from '@/components/data-table/data-table-features'
import { DataTableFormDialog } from '@/components/data-table/data-table-form-dialog'
import { RowActionsContext } from '@/components/data-table/data-table-row-actions'
import { DataTableTableView } from '@/components/data-table/data-table-table-view'
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar'
import { type DataView } from '@/components/data-table/data-table-view-switcher'
import { useDataTable } from '@/hooks/use-data-table'
import { type CardRenderProps, DataTableCardView } from './data-table-card-view'

type DataTableProps<TData extends RowData & { id: string }> = {
  /** Singular noun, used in buttons, dialogs and messages */
  name: string
  pluralName?: string
  createLabel?: string
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
  getLabel: (row: TData) => string

  /** Dialog forms. row is undefined when creating */
  renderForm?: (props: { row?: TData; close: () => void }) => ReactNode
  /** Page forms. Ignored for create and edit when renderForm is set */
  createHref?: string
  getEditHref?: (row: TData) => string
  getViewHref?: (row: TData) => string

  onDelete?: (rows: TData[]) => Promise<DeleteResult>
  getExportRow?: (row: TData) => ExportRow
  /** Replaces the default card in card view */
  renderCard?: (props: CardRenderProps<TData>) => ReactNode
}

export function DataTable<TData extends RowData & { id: string }>({
  name,
  pluralName = `${name}s`,
  createLabel = `New ${name}`,
  columns,
  data,
  getLabel,
  renderForm,
  createHref,
  getEditHref,
  getViewHref,
  onDelete,
  getExportRow,
  renderCard,
}: DataTableProps<TData>) {
  const { table, sorting, globalFilter, deselect } = useDataTable({
    columns,
    data,
    selectable: Boolean(onDelete || getExportRow),
    rowActions: Boolean(renderForm || getEditHref || getViewHref || onDelete),
  })
  const [view, setView] = useState<DataView>('table')
  // Rows stay set while the dialogs animate closed
  const [form, setForm] = useState<{ open: boolean; row?: TData }>({
    open: false,
  })
  const [removal, setRemoval] = useState<{ open: boolean; rows: TData[] }>({
    open: false,
    rows: [],
  })
  const closeForm = () => setForm(current => ({ ...current, open: false }))
  const confirmDelete = (rows: TData[]) => setRemoval({ open: true, rows })
  const emptyMessage = `No ${pluralName} found.`

  const rowActions = {
    getViewHref: getViewHref && ((row: unknown) => getViewHref(row as TData)),
    getEditHref: getEditHref && ((row: unknown) => getEditHref(row as TData)),
    onEdit: renderForm
      ? (row: unknown) => setForm({ open: true, row: row as TData })
      : undefined,
    onDelete: onDelete
      ? (row: unknown) => confirmDelete([row as TData])
      : undefined,
  }

  return (
    <RowActionsContext.Provider value={rowActions}>
      <DataTableToolbar
        table={table}
        createLabel={createLabel}
        pluralName={pluralName}
        search={globalFilter}
        view={view}
        onViewChange={setView}
        onCreate={renderForm ? () => setForm({ open: true }) : undefined}
        createHref={createHref}
        onDeleteSelected={onDelete ? confirmDelete : undefined}
        getExportRow={getExportRow}
      />

      {view === 'table' ? (
        <DataTableTableView table={table} emptyMessage={emptyMessage} />
      ) : (
        // A new search or sort starts again from the first batch
        <DataTableCardView
          key={JSON.stringify([globalFilter, sorting])}
          table={table}
          emptyMessage={emptyMessage}
          renderCard={renderCard}
        />
      )}

      {renderForm && (
        <DataTableFormDialog
          open={form.open}
          title={form.row ? `Edit ${name}` : `New ${name}`}
          onClose={closeForm}
        >
          {renderForm({ row: form.row, close: closeForm })}
        </DataTableFormDialog>
      )}

      {onDelete && (
        <ConfirmDeleteDialog
          open={removal.open}
          onOpenChange={open => setRemoval(current => ({ ...current, open }))}
          name={name}
          pluralName={pluralName}
          label={removal.rows[0] && getLabel(removal.rows[0])}
          count={removal.rows.length}
          onConfirm={() => onDelete(removal.rows)}
          onDeleted={() => deselect(removal.rows.map(row => row.id))}
        />
      )}
    </RowActionsContext.Provider>
  )
}
