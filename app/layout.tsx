import type { Metadata } from 'next'
import './style.css'

export const metadata: Metadata = {
  title: 'Ersurer | Yapay Zekâ Çağrı Merkezi',
  description: 'İşletmenize özel sesli yapay zekâ asistanı için demo talep edin.',
}

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>
}
