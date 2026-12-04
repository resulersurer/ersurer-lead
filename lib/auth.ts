import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

export const sessionName = 'ersurer_session'
export const sessionAge = 60 * 60 * 8

export function matches(first: string, second: string) {
  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(digest(first), digest(second))
}

export function adminPassword() {
  const password = process.env.ADMIN_PASSWORD
  return password && password.length >= 16 ? password : undefined
}

export function signSession(expiry: number, password: string) {
  const signature = createHmac('sha256', password).update(String(expiry)).digest('hex')
  return `${expiry}.${signature}`
}

export async function isAdmin() {
  const password = adminPassword()
  const token = (await cookies()).get(sessionName)?.value
  if (!password || !token) return false
  const expiry = Number(token.split('.')[0])
  return Number.isSafeInteger(expiry) && expiry > Date.now() && matches(token, signSession(expiry, password))
}
