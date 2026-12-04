import Link from 'next/link'
import { AudioLines } from 'lucide-react'

export default function Brand() {
  return <Link className="brand" href="/" aria-label="Ersurer ana sayfa">
    <span className="brandmark"><AudioLines size={22} /></span>
    <span>Ersurer<span className="brand-caption">YAZILIM VE TEKNOLOJİ</span></span>
  </Link>
}
