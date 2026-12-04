'use client'

import { useActionState, useState } from 'react'
import { ArrowUpRight, CircleCheck, LockKeyhole } from 'lucide-react'
import { submitLead } from './actions'

export default function DemoForm() {
  const [state, action, pending] = useActionState(submitLead, { success: false, message: '' })
  const [values, setValues] = useState({ name: '', company: '', email: '', phone: '', useCase: '', message: '' })
  function field(name: keyof typeof values) {
    return {
      name,
      value: values[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const value = event.target.value
        setValues(previous => ({ ...previous, [name]: value }))
      },
    }
  }

  return <section className="form-card" id="demo">
    <div className="eyebrow">TANIŞALIM</div>
    <h2>Demo talep edin</h2>
    <p className="muted">Çağrı akışınızı birlikte inceleyelim ve işletmenize uygun bir demo hazırlayalım.</p>
    {state.success ? <div className="notice success" role="status"><CircleCheck size={20} />{state.message}</div> :
      <form action={action} className="demo-form">
        <div className="form-grid">
          <label>Ad soyad <input {...field('name')} placeholder="Adınız Soyadınız" autoComplete="name" required minLength={2} maxLength={120}/></label>
          <label>Şirket <input {...field('company')} placeholder="Şirket adı" autoComplete="organization" required minLength={2} maxLength={160} /></label>
          <label>İş e-postası <input {...field('email')} type="email" placeholder="ornek@sirket.com" autoComplete="email" required maxLength={254} /></label>
          <label>Telefon <span className="optional">(isteğe bağlı)</span><input {...field('phone')} type="tel" placeholder="+90 5XX XXX XX XX" autoComplete="tel" maxLength={30} /></label>
        </div>
        <label>İlgilendiğiniz çözüm
          <select {...field('useCase')}>
            <option value="">Bir çözüm seçin</option>
            <option>Gelen çağrıları karşılama</option>
            <option>Randevu ve rezervasyon</option>
            <option>Müşteri destek otomasyonu</option>
            <option>Diğer</option>
          </select>
        </label>
        <label>İhtiyacınız <span className="optional">(isteğe bağlı)</span>
          <textarea {...field('message')} placeholder="Çağrı hacminiz veya otomatikleştirmek istediğiniz süreç..." rows={3} maxLength={2000} />
        </label>
        <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        {state.message && <p role="alert" className="notice">{state.message}</p>}
        <button className="primary" disabled={pending}>{pending ? 'Gönderiliyor…' : 'Demo talebi gönder'}<ArrowUpRight size={18} /></button>
        <small><LockKeyhole size={13} /> İletişim bilgileriniz demo talebinizi değerlendirmek için alınır.</small>
      </form>}
  </section>
}
