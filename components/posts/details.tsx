import { PostWithAuthor } from '@/actions/post-actions'
import { DeletePostButton } from '@/components/posts/delete-post-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Pencil } from 'lucide-react'
import Link from 'next/link'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

export async function PostDetails({
  post,
  isAuthor,
}: {
  post: PostWithAuthor
  isAuthor: boolean
}) {
  const createdAt = new Date(post.createdAt)

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex justify-between items-start">
          <div>
            <Badge variant={post.published ? 'default' : 'secondary'}>
              {post.published ? 'Published' : 'Draft'}
            </Badge>
            <CardTitle className="text-2xl">{post.title}</CardTitle>
          </div>
          {isAuthor && (
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href={`/posts/${post.id}/edit`} />}
              >
                <Pencil />
                Edit
              </Button>
              <DeletePostButton id={post.id} title={post.title} />
            </div>
          )}
        </div>
        <CardDescription>
          By {post.author?.name ?? 'Unknown'} on{' '}
          <time dateTime={createdAt.toISOString()}>
            {dateFormat.format(createdAt)}
          </time>
        </CardDescription>
      </CardHeader>
      <Separator />
      <CardContent>
        {post.content ? (
          <p className="leading-7 whitespace-pre-wrap">{post.content}</p>
        ) : (
          <p className="text-muted-foreground">This post has no content.</p>
        )}
      </CardContent>
    </Card>
  )
}
