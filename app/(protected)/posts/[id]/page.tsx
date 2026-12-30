import { getPost } from '@/actions/post-actions'
import { PostDetails } from '@/components/posts/details'
import { Button } from '@/components/ui/button'
import { getSession } from '@/lib/session'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Suspense } from 'react'

type Params = Promise<{ id: string }>

export default function PostDetailPage({ params }: { params: Params }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Button
        variant="ghost"
        size="sm"
        className="self-start"
        nativeButton={false}
        render={<Link href="/posts" />}
      >
        <ArrowLeft />
        Back to posts
      </Button>

      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
      >
        <PostContent params={params} />
      </Suspense>
    </div>
  )
}

async function PostContent({ params }: { params: Params }) {
  const { id } = await params

  const session = await getSession()
  if (!session) redirect('/login') // change to your sign-in route

  const result = await getPost(id)
  if (!result.success) {
    // Database errors have a code and go to error.tsx, not the 404 page
    if (result.code) throw new Error(result.error)
    notFound()
  }

  const post = result.data

  if (!post) notFound()

  return (
    <PostDetails post={post} isAuthor={post.authorId === session.user.id} />
  )
}
