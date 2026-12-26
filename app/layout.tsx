import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DNCL2 Lab',
  description: '大学入学共通テスト「情報Ⅰ」の共通テスト用プログラム表記（DNCL2）をブロック操作で学べるプログラミング学習ツール',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="bg-1 text-gray-900 dark:text-white min-h-screen">
        {children}
      </body>
    </html>
  )
}
