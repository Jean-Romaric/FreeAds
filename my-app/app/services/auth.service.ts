import type { AuthUser } from '@/app/types'

type AuthResponse = { token: string; user: AuthUser }

type RegisterInput = {
  name: string
  email: string
  password: string
  phone?: string
}

async function post(path: string, body: unknown) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)  
  if (res.ok === false) {
    let message = 'Une erreur est survenue'

    if (data && data.error) {
      message = data.error
    }

    throw new Error(message)
  }
  return data
}
//-----------------------------------------------------
export function loginRequest(email: string, password: string): Promise<AuthResponse> {

  return post('/api/auth/login', { email, password }).then((data) => {
    if (
      !data ||
      typeof data.token !== 'string' ||
      !data.user ||
      typeof data.user !== 'object' ||
      typeof data.user.id !== 'number' ||
      typeof data.user.email !== 'string' ||
      (data.user.name !== null && typeof data.user.name !== 'string') ||
      (data.user.role !== 'user' && data.user.role !== 'admin')
    ) {
      throw new Error('Réponse de connexion invalide')
    }
    return data as AuthResponse
  })
}

export async function registerRequest(input: RegisterInput): Promise<AuthResponse> {
  const data = await post('/api/auth/register', input)
  if (data.token) return data
  // Si l'inscription ne renvoie pas encore de token, on se connecte juste après
  return loginRequest(input.email, input.password)
}