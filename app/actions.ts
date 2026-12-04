'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { adminPassword, isAdmin, matches, sessionAge, sessionName, signSession } from '../lib/auth'
import { changeStage, createLead, leadSchema, stageSchema } from '../lib/leads'

export async function submitLead(_: { success: boolean; message: string }, form: FormData) {
  if (form.get('website')) return { success: false, message: 'Talep gönderilemedi.' }
  const lead = leadSchema.safeParse(Object.fromEntries(form))
  if (!lead.success) {
    return { success: false, message: 'Lütfen adınızı, şirketinizi ve geçerli iletişim bilgilerinizi kontrol edin.' }
  }
  try {
    await createLead(lead.data, 'Web formu')
  } catch {
    return { success: false, message: 'Talep kaydedilemedi. Biraz sonra tekrar deneyin.' }
  }
  return { success: true, message: 'Demo talebiniz alındı. Ekibimiz sizinle iletişime geçecek.' }
}

export async function signIn(form: FormData) {
  const password = adminPassword()
  const input = form.get('password')
  if (!password || typeof input !== 'string' || !matches(input, password)) redirect('/panel?login=failed')
  const jar = await cookies()
  jar.set(sessionName, signSession(Date.now() + sessionAge * 1000, password), {
    httpOnly: true,
    secure: Boolean(process.env.VERCEL),
    sameSite: 'lax',
    path: '/panel',
    maxAge: sessionAge,
  })
  redirect('/panel')
}

export async function signOut() {
  const jar = await cookies()
  jar.set(sessionName, '', { path: '/panel', maxAge: 0 })
  redirect('/panel')
}

export async function updateLead(form: FormData) {
  if (!await isAdmin()) redirect('/panel')
  const id = form.get('id')
  const stage = stageSchema.safeParse(form.get('stage'))
  if (typeof id !== 'string' || !stage.success) return
  await changeStage(id, stage.data)
  revalidatePath('/panel')
}
