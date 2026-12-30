import { getPosts } from '@/actions/post-actions'
import { PostsDataTableClient } from '@/components/posts/posts-data-table-client'

export async function PostsDataTable() {
  const result = await getPosts()

  if (!result.success) {
    return <p className="text-secondary">{result.error}</p>
  }

  return <PostsDataTableClient data={result.data} />
}
