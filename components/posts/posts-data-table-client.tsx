'use client'

import { deletePosts, PostWithAuthor } from '@/actions/post-actions'
import { DataTable } from '@/components/data-table/data-table'
import { POST_COLUMNS } from '@/components/posts/columns'
import { PostForm } from '@/components/posts/form'
import { useRouter } from 'next/navigation'

export function PostsDataTableClient({ data }: { data: PostWithAuthor[] }) {
  const router = useRouter()

  // Uses deletePost, so each post gets the same checks as a single delete
  async function deleteSelected(posts: PostWithAuthor[]) {
    const result = await deletePosts(posts.map(post => post.id))
    const deleted = result.success ? result.deleted : 0
    const failed = posts.length - deleted

    router.refresh()
    return {
      deleted,
      failed,
      error: result.success
        ? failed > 0
          ? 'You can only delete your own posts'
          : undefined
        : result.error,
    }
  }

  return (
    <DataTable
      columns={POST_COLUMNS}
      data={data}
      getRowId={post => post.id}
      searchPlaceholder="Search..."
      createLabel="New post"
      editLabel="Edit post"
      onBulkDelete={deleteSelected}
      exportFileName="posts"
      getExportRow={post => ({
        Title: post.title,
        Content: post.content ?? '',
        Author: post.author.name ?? 'Unknown',
        Status: post.published ? 'Published' : 'Draft',
        Created: new Date(post.createdAt).toISOString(),
      })}
      formMode="dialog"
      renderForm={({ row, close }) => (
        <PostForm
          key={row?.id ?? 'new'}
          post={
            row && {
              id: row.id,
              title: row.title,
              content: row.content ?? '',
              published: row.published,
            }
          }
          onDone={close}
        />
      )}
    />
  )
}
