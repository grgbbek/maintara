'use client'

import { toast } from '@/components/ui/toast'
import { SidebarActionId, SidebarItem } from '@/types/sidebar'

export function useSidebarActions() {
  const handlers: Record<SidebarActionId, (item: SidebarItem) => void> = {
    'share-project': async item => {
      try {
        const url = new URL(item.url ?? '/', window.location.origin)
        await navigator.clipboard.writeText(url.href)
        toast.add({ type: 'success', title: 'Link copied!' })
      } catch {
        toast.add({
          type: 'error',
          title: 'Could not copy the link',
        })
      }
    },
    'delete-project': item => {
      // TODO: open a confirm dialog, then call your delete API
      toast.add({
        type: 'error',
        title: `Delete is not set up for ${item.title}`,
      })
    },
  }

  return (id: SidebarActionId, item: SidebarItem) => handlers[id](item)
}
