import { ArrowDown, ArrowUpRight, AudioLines, CalendarCheck, Headphones, PhoneIncoming, Workflow } from 'lucide-react'
import Link from 'next/link'
import Brand from './brand'
import DemoForm from './demo-form'

const bars = [11, 18, 12, 26, 36, 20, 44, 29, 47, 62, 37, 53, 32, 20, 39, 56, 76, 53, 32, 45, 66, 52, 31, 18, 36, 47, 25, 17, 28, 12, 19, 9]
const solutions = [
  { icon: PhoneIncoming, title: 'Çağrı karşılama', text: 'Gelen aramaları yanıtlayın, ihtiyacı anlayın ve çağrıyı doğru ekibe yönlendirin.' },
  { icon: CalendarCheck, title: 'Randevu ve rezervasyon', text: 'Uygun saatleri sesli sunun ve randevu taleplerini iş akışınıza aktarın.' },
  { icon: Workflow, title: 'Müşteri destek otomasyonu', text: 'Sık soruları yanıtlayın ve ekibin müdahale etmesi gereken talepleri kaydedin.' },
]

export default function Home() {
  return <>
    <header className="site-header"><div className="shell nav">
      <Brand />
      <a className="nav-link" href="#cozumler">Çözümler</a>
      <a className="outline" href="#demo">Demo talep edin <ArrowUpRight size={16} /></a>
    </div></header>
    <main>
      <div className="shell hero">
        <div className="hero-copy">
          <div className="pill"><span /> YAPAY ZEKÂ ÇAĞRI MERKEZİ</div>
          <h1>Her çağrıya<br /> <em>akıllı bir yanıt.</em></h1>
          <p className="intro">İşletmenize özel sesli yapay zekâ asistanıyla çağrıları karşılayın, randevuları yönetin ve müşteri taleplerini ekibinize aktarın.</p>
          <div className="signal">
            <div className="signal-header"><span className="signal-icon"><Headphones size={19} /></span><div><strong>Sesli asistan</strong><span>Çağrı akışı önizlemesi</span></div><AudioLines className="signal-mark" size={19} /></div>
            <div className="wave" aria-hidden="true">{bars.map((bar, index) => <i key={index} style={{height: bar + '%'}} />)}</div>
            <div className="signal-caption"><span>Karşılama</span><span>İhtiyacı anlama</span><span>Yönlendirme</span></div>
          </div>
          <a className="discover" href="#cozumler"><ArrowDown size={15} /> Kullanım alanlarını keşfedin</a>
        </div>
        <DemoForm />
      </div>
      <section id="cozumler" className="solutions"><div className="shell">
        <div className="eyebrow">KULLANIM ALANLARI</div>
        <h2>Çağrı merkeziniz için çözümler</h2>
        <div className="solution-grid">{solutions.map(({icon: Icon, title, text}) => <article key={title}><span className="signal-icon"><Icon size={20} /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
    </main>
    <footer className="shell footer"><Brand /><Link href="/panel">Yönetim paneli <ArrowUpRight size={15} /></Link></footer>
  </>
}
