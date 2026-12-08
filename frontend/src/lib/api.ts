const JSON_HEADERS = { Accept: 'application/json' }

type FormValue = string | number | boolean | null | undefined

async function readBody(res: Response): Promise<Record<string, unknown> | null> {
  try {
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : null
  } catch {
    return null
  }
}

function failure(res: Response, body: Record<string, unknown> | null): Error {
  // Auth replies carry the useful text in `reason`; 5xx reasons may hold DB detail, so `error` wins there.
  const fields = res.status === 403 ? [body?.reason, body?.error] : [body?.error, body?.reason]
  const text = fields.find((v): v is string => typeof v === 'string' && v !== '')
  return new Error(text ?? `İstek başarısız oldu (${res.status}).`)
}

async function request(url: string, init: RequestInit): Promise<Record<string, unknown> | null> {
  const res = await fetch(url, { ...init, credentials: 'same-origin' })
  const body = await readBody(res)
  if (res.status === 401) {
    location.assign('/login')
    throw failure(res, body)
  }
  if (!res.ok) throw failure(res, body)
  return body
}

export async function getJson<T>(url: string): Promise<T> {
  const body = await request(url, { headers: { ...JSON_HEADERS } })
  if (!body) throw new Error('Sunucudan geçersiz yanıt alındı.')
  return body as T
}

export async function postAction(url: string, body: Record<string, FormValue>): Promise<{ message: string }> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(body)) {
    if (value !== undefined && value !== null) params.append(key, String(value))
  }
  const data = await request(url, {
    method: 'POST',
    headers: { ...JSON_HEADERS, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  })
  return { message: typeof data?.message === 'string' ? data.message : '' }
}
