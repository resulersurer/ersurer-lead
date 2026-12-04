import { createHash, randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import { z } from 'zod'

export const stages = ['Yeni', 'İletişime geçildi', 'Demo planlandı', 'Kazanıldı', 'Kapandı'] as const
export const stageSchema = z.enum(stages)

export const leadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(160),
  email: z.email().max(254).or(z.literal('')).default(''),
  phone: z.string().trim().max(30).refine(value => !value || /^\+?[0-9 ()-]+$/.test(value) && value.replace(/\D/g, '').length >= 10 && value.replace(/\D/g, '').length <= 15).default(''),
  useCase: z.string().trim().max(120).default(''),
  message: z.string().trim().max(2000).default(''),
}).refine(lead => lead.email || lead.phone)

export type Lead = z.infer<typeof leadSchema> & {
  id: string
  source: string
  stage: typeof stages[number]
  created_at: string | Date
}

type Database = { query: (sql: string, params?: string[]) => Promise<{rows: unknown[]}> }
const runtime = globalThis as typeof globalThis & { ersurerDatabase?: Promise<Database> }

async function connect(): Promise<Database> {
  let db: Database
  const connectionString = process.env.DATABASE_URL || process.env.STORAGE_DATABASE_URL
  if (connectionString) {
    db = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 5000 })
  } else {
    if (process.env.VERCEL) throw new Error('DATABASE_URL or STORAGE_DATABASE_URL is required')
    const { PGlite } = await import('@electric-sql/pglite')
    db = new PGlite('.data')
  }
  await db.query(`CREATE TABLE IF NOT EXISTS ersurer_leads (
    id text PRIMARY KEY, name text NOT NULL, company text NOT NULL,
    email text NOT NULL, phone text NOT NULL, use_case text NOT NULL,
    message text NOT NULL, source text NOT NULL, stage text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`)
  return db
}

function database() {
  return runtime.ersurerDatabase ??= connect().catch(error => {
    delete runtime.ersurerDatabase
    throw error
  })
}

export async function createLead(lead: z.infer<typeof leadSchema>, source: string, requestKey?: string) {
  const db = await database()
  const id = requestKey
    ? createHash('sha256').update(requestKey).digest('hex')
    : randomUUID()
  await db.query(
    'INSERT INTO ersurer_leads (id,name,company,email,phone,use_case,message,source,stage) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING',
    [id, lead.name, lead.company, lead.email, lead.phone, lead.useCase, lead.message, source, stages[0]],
  )
  return id
}

export const pageSize = 50

export async function listLeads(search: string, stage: Lead['stage'] | undefined, page: number) {
  const db = await database()
  const { rows } = await db.query(`
    SELECT id,name,company,email,phone,use_case AS "useCase",message,source,stage,created_at
    FROM ersurer_leads
    WHERE ($1 = '' OR strpos(lower(company || ' ' || name || ' ' || email || ' ' || phone), lower($1)) > 0)
      AND ($2 = '' OR stage = $2)
    ORDER BY created_at DESC, id DESC LIMIT $3 OFFSET $4
  `, [search, stage ?? '', String(pageSize + 1), String((page - 1) * pageSize)])
  return rows as Lead[]
}

export async function changeStage(id: string, stage: Lead['stage']) {
  const db = await database()
  await db.query('UPDATE ersurer_leads SET stage = $2 WHERE id = $1', [id, stage])
}
