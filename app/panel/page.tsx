import { ArrowLeft, Inbox, Search } from 'lucide-react'
import Link from 'next/link'
import Brand from '../brand'
import { signIn, signOut, updateLead } from '../actions'
import { adminPassword, isAdmin } from '../../lib/auth'
import { listLeads, pageSize, stages, stageSchema } from '../../lib/leads'

export const metadata = { title: 'Yönetim Paneli | Ersurer', robots: { index: false, follow: false } }

export default async function Panel({searchParams}: {searchParams: Promise<{ q?: string; stage?: string; login?: string; page?: string }>}) {
  const params = await searchParams
  const authorized = await isAdmin()
  const search = typeof params.q === 'string' ? params.q.slice(0, 150) : ''
  const stage = stageSchema.safeParse(params.stage).data
  const requestedPage = Number(params.page)
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 10000) : 1
  const leads = authorized ? await listLeads(search, stage, page).catch(() => null) : undefined
  const pageLink = (nextPage: number) => ({
    pathname: '/panel',
    query: { q: search || undefined, stage, page: nextPage },
  })

  return <>
    <header className="site-header"><div className="shell nav"><Brand />
      {authorized ? <form action={signOut}><button className="outline">Çıkış yap</button></form> : <Link className="outline" href="/"><ArrowLeft size={15} /> Ana sayfa</Link>}
    </div></header>
    <main className="shell panel">
    {!authorized ? <section className="form-card login">
      <div className="eyebrow">ERSURER</div><h1>Yönetim paneli</h1>
      {!adminPassword() ? <p className="muted">Panel erişimi henüz yapılandırılmadı.</p> :
      <form action={signIn} className="demo-form">
        <label>Yönetici parolası<input name="password" type="password" autoComplete="current-password" required maxLength={512} /></label>
        {params.login === 'failed' && <p className="notice" role="alert">Parola doğrulanamadı.</p>}
        <button className="primary">Giriş yap</button>
      </form>}
    </section> : <>
      <div className="eyebrow">YÖNETİM PANELİ</div>
      <h1>Satış talepleri</h1>
      <p className="muted">Web formu ve entegrasyonlardan gelen talepleri takip edin.</p>
      <form className="filters"><label><span>Talep ara</span><input name="q" placeholder="Şirket, kişi, e-posta veya telefon" defaultValue={search} /></label>
        <label>Durum<select name="stage" defaultValue={stage ?? ''}><option value="">Tüm durumlar</option>{stages.map(item => <option key={item}>{item}</option>)}</select></label>
        <button className="outline"><Search size={16} /> Filtrele</button>
      </form>
      {leads === null ? <p className="notice" role="alert">Talepler yüklenemedi. Biraz sonra tekrar deneyin.</p> : leads?.length ?
      <div className="table-wrap"><table><thead><tr><th>Şirket / kişi</th><th>İletişim</th><th>Talep</th><th>Kaynak / tarih</th><th>Durum</th></tr></thead>
        <tbody>{leads.slice(0, pageSize).map(lead => <tr key={lead.id}>
          <td><strong>{lead.company}</strong><span>{lead.name}</span></td>
          <td>{lead.email && <a href={`mailto:${lead.email}`}>{lead.email}</a>}{lead.phone && <a href={`tel:${lead.phone}`}>{lead.phone}</a>}</td>
          <td>{lead.useCase || '—'}{lead.message && <details><summary>Talep notu</summary><p>{lead.message}</p></details>}</td>
          <td>{lead.source}<span>{new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', dateStyle: 'medium' }).format(new Date(lead.created_at))}</span></td>
          <td><form className="stage-form" action={updateLead}><input type="hidden" name="id" value={lead.id} /><select name="stage" defaultValue={lead.stage} aria-label={`${lead.company} talep durumu`}>{stages.map(item => <option key={item}>{item}</option>)}</select><button className="outline">Kaydet</button></form></td>
        </tr>)}</tbody></table></div> :
      <div className="empty"><Inbox size={23} /><h2>{search || stage ? 'Eşleşen talep yok' : 'Henüz talep yok'}</h2><p className="muted">{search || stage ? 'Farklı bir arama veya durum seçebilirsiniz.' : 'Yeni demo talepleri burada görünecek.'}</p></div>}
      {leads && (page > 1 || leads.length > pageSize) && <nav className="pagination" aria-label="Talep sayfaları">
        {page > 1 && <Link className="outline" href={pageLink(page - 1)}>Önceki</Link>}
        <span>Sayfa {page}</span>
        {leads.length > pageSize && <Link className="outline" href={pageLink(page + 1)}>Sonraki</Link>}
      </nav>}
    </>}
    </main>
  </>
}
