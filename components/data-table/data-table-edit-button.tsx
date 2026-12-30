'use client'

import { Button } from '@/components/ui/button'
import { Pencil } from 'lucide-react'
import Link from 'next/link'
import { createContext, useContext } from 'react'

export const DataTableEditContext = createContext<
  ((row: unknown) => void) | null
>(null)

export function useDataTableEdit<TData>() {
  const openEdit = useContext(DataTableEditContext)
  return openEdit as ((row: TData) => void) | null
}

export function DataTableEditButton<TData>({
  row,
  href,
}: {
  row: TData
  href: string
}) {
  const openEdit = useContext(DataTableEditContext)
  const content = (
    <>
      <Pencil />
      <span className="sr-only">Edit</span>
    </>
  )

  if (openEdit) {
    return (
      <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
        {content}
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      nativeButton={false}
      render={<Link href={href} />}
    >
      {content}
    </Button>
  )
}
