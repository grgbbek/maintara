import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

type UserAvatarProps = {
  name: string
  avatar?: string | null
  className?: string
}

export function UserAvatar({ name, avatar, className }: UserAvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()

  return (
    <Avatar className={className}>
      <AvatarImage src={avatar ?? undefined} alt={name} />
      <AvatarFallback>{initials || 'U'}</AvatarFallback>
    </Avatar>
  )
}
