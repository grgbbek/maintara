'use client'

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
import { useZenstack } from '@/lib/use-zenstack'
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
  const client = useZenstack()
  const createPost = client.post.useCreate()
  const updatePost = client.post.useUpdate()
  const isPending = isSubmitting || createPost.isPending || updatePost.isPending

  async function handleFormSubmit(values: PostFormType) {
    const failed = post ? 'Failed to update post' : 'Failed to create post'
    const data = {
      title: values.title,
      content: values.content.trim(),
      published: values.published,
    }

    try {
      const saved = post
        ? await updatePost.mutateAsync({ where: { id: post.id }, data })
        : await createPost.mutateAsync({ data })

      toast.add({
        type: 'success',
        title: post ? 'Post updated.' : 'Post created.',
      })
      if (onDone) {
        onDone()
        router.refresh()
      } else {
        router.push(`/posts/${saved.id}`)
      }
    } catch (error) {
      toast.add({
        type: 'error',
        title: failed,
        description:
          error instanceof Error
            ? error.message
            : 'Check your connection and try again',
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
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : post ? 'Save changes' : 'Create post'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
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
