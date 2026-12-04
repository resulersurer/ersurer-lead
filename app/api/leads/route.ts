import { matches } from '../../../lib/auth'
import { createLead, leadSchema } from '../../../lib/leads'

export async function POST(request: Request) {
  const token = process.env.LEAD_API_TOKEN
  if (!token || token.length < 24 || !matches(request.headers.get('authorization') ?? '', `Bearer ${token}`)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const lead = leadSchema.safeParse(body?.args ?? body)
  if (!lead.success) return Response.json({ error: 'Invalid lead' }, { status: 400 })

  const key = request.headers.get('idempotency-key')
  if (key && key.length > 200) return Response.json({ error: 'Invalid idempotency key' }, { status: 400 })

  const callId = body?.call?.call_id
  const requestKey = key ? `api:${key}` :
    body?.args && typeof callId === 'string' && callId.length <= 200 && callId
      ? `retell:${callId}`
      : undefined

  try {
    const id = await createLead(lead.data, 'Entegrasyon', requestKey)
    return Response.json({ id, success: true }, { status: 201 })
  } catch {
    return Response.json({ error: 'Lead could not be saved' }, { status: 503 })
  }
}
