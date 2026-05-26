'use client'
import { usePathname } from 'next/navigation'
import Sidebar from '../components/Sidebar'

export default function ConditionalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isAuthPage = pathname === '/login' || pathname === '/register'

  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <div className='app-shell'>
      <Sidebar />
      <main className='app-main'>
        <div className='app-content'>{children}</div>
      </main>
    </div>
  )
}
