'use client'

import { createPost, updatePost } from '@/actions/post-actions'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { postFormSchema, PostFormType } from '@/types/post'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { Field, FieldError, FieldGroup, FieldLabel } from '../ui/field'

type PostFormProps = {
  /** Pass a post to edit it. Leave out to create a new one. */
  post?: PostFormType & { id: string }
  /** Pass this in a dialog. It runs after saving or cancelling. */
  onDone?: () => void
}

export function PostForm({ post, onDone }: PostFormProps) {
  const router = useRouter()
  const form = useForm<PostFormType>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: post?.title ?? '',
      content: post?.content ?? '',
      published: post?.published ?? false,
    },
  })
  const { isSubmitting } = form.formState

  async function handleFormSubmit(values: PostFormType) {
    const failed = post ? 'Failed to update post' : 'Failed to create post'
    try {
      const result = post
        ? await updatePost(post.id, values)
        : await createPost(values)

      if (!result.success || !result.data) {
        toast.add({ type: 'error', title: failed, description: result.error })
        return
      }

      toast.add({
        type: 'success',
        title: result.message ?? 'Post saved',
      })
      if (onDone) {
        onDone()
        router.refresh()
      } else {
        router.push(`/posts/${result.data.id}`)
      }
    } catch {
      toast.add({
        type: 'error',
        title: failed,
        description: 'Check your connection and try again',
      })
    }
  }

  const formElement = (
    <form onSubmit={form.handleSubmit(handleFormSubmit)}>
      <FieldGroup>
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Title</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="Post title"
                autoFocus
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="content"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Content</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="Type your post content"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="published"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                id={field.name}
                name={field.name}
                ref={field.ref}
                checked={field.value}
                onCheckedChange={field.onChange}
                onBlur={field.onBlur}
              />
              <FieldLabel htmlFor={field.name} className="font-normal">
                Published
              </FieldLabel>
            </Field>
          )}
        />
        <Field orientation="horizontal">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : post ? 'Save changes' : 'Create post'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => {
              if (onDone) onDone()
              else router.push(post ? `/posts/${post.id}` : '/posts')
            }}
          >
            Cancel
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )

  // In a dialog, the dialog already supplies the frame and title
  if (onDone) return formElement

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{post ? 'Edit post' : 'Create new post'}</CardTitle>
        <CardDescription>
          {post
            ? 'Update the title, content or status'
            : 'Create a new post with title and content'}
        </CardDescription>
      </CardHeader>
      <CardContent>{formElement}</CardContent>
    </Card>
  )
}
