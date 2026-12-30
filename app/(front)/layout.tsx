import { Navigation } from '@/components/front/navigation'

export default function FrontPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navigation />
      {children}
    </>
  )
}
