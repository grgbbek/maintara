'use client'

import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import { useZenstack } from '@/lib/use-zenstack'
import { User } from '@/types/auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(256),
  email: z.email().trim().min(1, 'Email is required'),
})

type FormValues = z.infer<typeof schema>

export function UserForm({
  user,
  onDone,
}: {
  user?: User
  onDone: () => void
}) {
  const client = useZenstack()
  const create = client.user.useCreate()
  const update = client.user.useUpdate()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
    },
  })
  const { isSubmitting } = form.formState

  async function onSubmit(values: FormValues) {
    try {
      if (user) {
        await update.mutateAsync({ where: { id: user.id }, data: values })
      } else {
        // pocId is filled in by the schema default
        await create.mutateAsync({ data: values })
      }
      toast.add({
        type: 'success',
        title: user ? 'User updated' : 'User created',
      })
      onDone()
    } catch (error) {
      toast.add({
        type: 'error',
        title: user ? 'Failed to update user' : 'Failed to create user',
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Name</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                autoFocus
                required
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Email</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="email"
                aria-invalid={fieldState.invalid}
                autoFocus
                required
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field orientation="horizontal">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : user ? 'Save changes' : 'Create user'}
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
