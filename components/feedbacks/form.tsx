'use client'

import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import {
  FEEDBACK_STATUS_LABELS,
  FEEDBACK_TYPE_LABELS,
} from '@/constants/feedback'
import { useZenstack } from '@/lib/use-zenstack'
import { FeedbackWithPocSummary } from '@/types/feedback'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(256),
  description: z.string().trim().min(1, 'Description is required'),
  type: z.enum(['BUG', 'FEATURE', 'GENERAL', 'OTHER']),
  status: z.enum(['OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED']),
})

type FormValues = z.infer<typeof schema>

export function FeedbackForm({
  feedback,
  onDone,
}: {
  /** Pass feedback to edit it. Leave out to create new feedback. */
  feedback?: FeedbackWithPocSummary
  onDone: () => void
}) {
  const client = useZenstack()
  const create = client.feedback.useCreate()
  const update = client.feedback.useUpdate()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: feedback?.title ?? '',
      description: feedback?.description ?? '',
      type: feedback?.type ?? 'GENERAL',
      status: feedback?.status ?? 'OPEN',
    },
  })
  const { isSubmitting } = form.formState

  async function onSubmit(values: FormValues) {
    try {
      if (feedback) {
        await update.mutateAsync({ where: { id: feedback.id }, data: values })
      } else {
        // pocId is filled in by the schema default
        await create.mutateAsync({ data: values })
      }
      toast.add({
        type: 'success',
        title: feedback ? 'Feedback updated' : 'Feedback created',
      })
      onDone()
    } catch (error) {
      toast.add({
        type: 'error',
        title: feedback
          ? 'Failed to update feedback'
          : 'Failed to create feedback',
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  function renderSelect(
    name: 'type' | 'status',
    label: string,
    options: Record<string, string>,
  ) {
    return (
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            <Select
              items={options}
              value={field.value}
              onValueChange={value => value && field.onChange(value)}
            >
              <SelectTrigger id={name} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(options).map(([value, text]) => (
                  <SelectItem key={value} value={value}>
                    {text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
      />
    )
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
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
                autoFocus
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Description</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {renderSelect('type', 'Type', FEEDBACK_TYPE_LABELS)}
        {feedback && renderSelect('status', 'Status', FEEDBACK_STATUS_LABELS)}
        <Field orientation="horizontal">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : feedback
                ? 'Save changes'
                : 'Create feedback'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onDone}
          >
            Cancel
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
