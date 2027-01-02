import { timingSafeEqual } from 'node:crypto'

const digits = /^[0-9]{8}$/
const headers = { 'Cache-Control': 'no-store' }

/** Only the server knows the code. A rejected entry never echoes the submitted value. */
export async function checkCode(request: Request, expected: string | undefined) {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST' } })
  }
  if (!expected || !digits.test(expected)) {
    return new Response(null, { status: 503, headers })
  }
  const json = request.headers.get('content-type')?.split(';')[0] === 'application/json'
  const body = json ? await request.json().catch(() => null) : null
  const code = body?.code
  const unlocked = typeof code === 'string' && digits.test(code)
    && timingSafeEqual(Buffer.from(code), Buffer.from(expected))
  return Response.json({ unlocked }, { headers })
}

export default {
  fetch(request: Request) {
    return checkCode(request, process.env.DOOM_ACCESS_CODE)
  },
}
