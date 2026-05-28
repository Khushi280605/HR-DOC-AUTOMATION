import type { Metadata } from 'next'
import { Sora } from 'next/font/google'
import AuthProvider from './providers'
import ConditionalLayout from './ConditionalLayout'
import '../app/globals.css'

const sora = Sora({ subsets: ['latin'], weight: ['300', '400', '500', '600'] })

export const metadata: Metadata = {
  title: 'AntDocs Portal',
  description: 'HR document automation portal.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='en'>
      <body className={sora.className}>
        <AuthProvider>
          <ConditionalLayout>{children}</ConditionalLayout>
        </AuthProvider>
      </body>
    </html>
  )
}