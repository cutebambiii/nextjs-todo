import type { Metadata } from 'next'
import { Rubik } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const rubik = Rubik({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Modern Task Manager',
  description: 'Organize your tasks with a clean, simple interface. Set priorities, track progress, get reminders, and stay productive.',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${rubik.className} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
