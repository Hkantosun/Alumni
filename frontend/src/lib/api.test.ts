import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getJson, postAction } from './api'

function reply(status: number, body: unknown) {
  return Promise.resolve(
    new Response(typeof body === 'string' ? body : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
}

describe('api', () => {
  const assign = vi.fn()
  const fetchMock = vi.fn()

  beforeEach(() => {
    assign.mockReset()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('location', { assign })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('getJson returns parsed body and sends same-origin credentials', async () => {
    fetchMock.mockReturnValue(reply(200, { a: 1 }))
    await expect(getJson<{ a: number }>('/api/panel/dashboard')).resolves.toEqual({ a: 1 })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/panel/dashboard')
    expect(init.credentials).toBe('same-origin')
    expect(init.headers.Accept).toBe('application/json')
  })

  it('getJson throws when a 200 body is not JSON', async () => {
    fetchMock.mockReturnValue(reply(200, '<html></html>'))
    await expect(getJson('/api/panel/dashboard')).rejects.toThrow()
  })

  it('redirects to /login on 401', async () => {
    fetchMock.mockReturnValue(reply(401, { error: 'x' }))
    await expect(getJson('/api/panel/admin')).rejects.toThrow()
    expect(assign).toHaveBeenCalledWith('/login')
  })

  it('postAction redirects to /login on 401', async () => {
    fetchMock.mockReturnValue(reply(401, { reason: 'Oturum yok' }))
    await expect(postAction('/dashboard/toggle-mentorship', {})).rejects.toThrow()
    expect(assign).toHaveBeenCalledWith('/login')
  })

  it('postAction throws the error field of a 400 body', async () => {
    fetchMock.mockReturnValue(reply(400, { error: 'Mentör zorunludur.' }))
    await expect(postAction('/dashboard/mentorship-request', { a: 'b' })).rejects.toThrow('Mentör zorunludur.')
    expect(assign).not.toHaveBeenCalled()
  })

  it('shows the reason on 403', async () => {
    fetchMock.mockReturnValue(reply(403, { error: 'Forbidden', reason: 'Yetkiniz yok.' }))
    await expect(getJson('/api/panel/admin')).rejects.toThrow('Yetkiniz yok.')
  })

  it('postAction falls back to the reason field', async () => {
    fetchMock.mockReturnValue(reply(403, { reason: 'Yetkiniz yok.' }))
    await expect(postAction('/admin/users/1/delete', {})).rejects.toThrow('Yetkiniz yok.')
  })

  it('postAction throws a generic message for non-JSON failures', async () => {
    fetchMock.mockReturnValue(reply(500, '<html>boom</html>'))
    await expect(postAction('/x', {})).rejects.toThrow(/500/)
  })

  it('postAction encodes the body as urlencoded and returns the message', async () => {
    fetchMock.mockReturnValue(reply(200, { message: 'Tamam' }))
    await expect(postAction('/dashboard/mentorship-request', { mentor_alumni_id: 3, request_message: 'Merhaba & selam', skip: undefined })).resolves.toEqual({
      message: 'Tamam',
    })
    const [, init] = fetchMock.mock.calls[0]
    expect(init.method).toBe('POST')
    expect(init.credentials).toBe('same-origin')
    expect(init.headers.Accept).toBe('application/json')
    expect(init.headers['Content-Type']).toBe('application/x-www-form-urlencoded')
    expect(init.body).toBe('mentor_alumni_id=3&request_message=Merhaba+%26+selam')
  })
})
