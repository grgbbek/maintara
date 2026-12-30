import { getPost } from '@/actions/post-actions'
import { PostForm } from '@/components/posts/form'
import { getSession } from '@/lib/session'
import { notFound, redirect } from 'next/navigation'
import { Suspense } from 'react'

export default function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <div>
      <h1 className="font-bold text-2xl mb-4">Edit Post</h1>
      <Suspense fallback={<p>Loading post...</p>}>
        <EditPostForm params={params} />
      </Suspense>
    </div>
  )
}

async function EditPostForm({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) redirect('/login')

  const { id } = await params
  const result = await getPost(id)
  const post = result.data

  if (!post) return notFound()

  return (
    <PostForm
      post={{
        id: post.id,
        title: post.title,
        content: post.content ?? '',
        published: post.published,
      }}
    />
  )
}
