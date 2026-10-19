import { auth } from '#/lib/auth'
import { getRequestHeaders } from '@tanstack/react-start/server'

/**
 * Ensures the current request is authenticated AND has the `admin` role.
 * Throws a plain Error (which TanStack Start serialises to the client).
 *
 * @param action - a short verb phrase used in the error message,
 *                 e.g. "create course", "delete lesson".
 */
export async function requireAdmin(action: string) {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
  })

  if (!session) {
    throw new Error('You need to have an account')
  }

  if (session.user.role !== 'admin') {
    throw new Error(`You are not allowed to ${action}`)
  }

  return session
}
