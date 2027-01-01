'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import {
  feedbackFormSchema,
  FeedbackFormType,
  FeedbackWithPocSummary,
} from '@/types/feedback'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Field, FieldError, FieldGroup, FieldLabel } from '../ui/field'

type FeedbackFormProps = {
  feedback?: FeedbackWithPocSummary
  onDone?: () => void
}

export function FeedbackForm({ feedback, onDone }: FeedbackFormProps) {
  const client = useZenstack()
  const createFeedback = client.feedback.useCreate()
  const updateFeedback = client.feedback.useUpdate()

  const form = useForm<FeedbackFormType>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: {
      title: feedback?.title ?? '',
      description: feedback?.description ?? '',
      type: feedback?.type ?? 'GENERAL',
      status: feedback?.status ?? 'OPEN',
    },
  })
  const { isSubmitting } = form.formState

  async function onSubmit(values: FeedbackFormType) {
    try {
      if (feedback) {
        await updateFeedback.mutateAsync({
          where: { id: feedback.id },
          data: values,
        })
      } else {
        await createFeedback.mutateAsync({ data: values })
      }
      toast.add({
        type: 'success',
        title: feedback ? 'Feedback updated.' : 'Feedback created.',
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

  const formElement = (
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
                placeholder="Feedback title"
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
              <FieldLabel htmlFor={field.name}>Content</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="Type your description"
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

  // In a dialog, the dialog already supplies the frame and title
  if (onDone) return formElement

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          {feedback ? 'Edit feedback' : 'Create new feedback'}
        </CardTitle>
        <CardDescription>
          {feedback
            ? 'Update the title, description or status'
            : 'Create a new feedback with title and description'}
        </CardDescription>
      </CardHeader>
      <CardContent>{formElement}</CardContent>
    </Card>
  )
}
