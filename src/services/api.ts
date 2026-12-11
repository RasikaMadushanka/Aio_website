const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api'

export const TOKEN_KEYS = {
  customer: 'aio.customer.token',
  admin: 'aio.admin.token',
} as const

export type AuthScope = keyof typeof TOKEN_KEYS

export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }

  /** True when the backend is down/unreachable, so callers can fall back to local data. */
  get isNetwork() {
    return this.status === 0 || this.status >= 502
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  auth?: AuthScope
  query?: Record<string, string | number | boolean | undefined | null>
}

export function getToken(scope: AuthScope) {
  try {
    return localStorage.getItem(TOKEN_KEYS[scope])
  } catch {
    return null
  }
}

export function setToken(scope: AuthScope, token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEYS[scope], token)
    else localStorage.removeItem(TOKEN_KEYS[scope])
  } catch {
    /* storage unavailable — session-only auth */
  }
}

export async function api<T>(path: string, { method = 'GET', body, auth, query }: RequestOptions = {}): Promise<T> {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== false) params.set(k, String(v))
  })
  const qs = params.toString()

  const headers: Record<string, string> = { Accept: 'application/json' }
  const isForm = body instanceof FormData
  if (body && !isForm) headers['Content-Type'] = 'application/json'

  const token = auth ? getToken(auth) : null
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}${qs ? `?${qs}` : ''}`, {
      method,
      headers,
      body: body ? (isForm ? (body as FormData) : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Please check your connection.')
  }

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 401 && auth) setToken(auth, null)
    throw new ApiError(res.status, data.message ?? 'Something went wrong.', data.errors ?? {})
  }

  return data as T
}

/** First validation message for a field, or the general message. */
export function errorText(err: unknown, field?: string) {
  if (err instanceof ApiError) {
    if (field && err.errors[field]) return err.errors[field][0]
    const first = Object.values(err.errors)[0]
    return first?.[0] ?? err.message
  }
  return 'Something went wrong.'
}
