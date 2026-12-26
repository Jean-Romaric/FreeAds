// Appels vers les routes protégées : ajoute automatiquement le token




export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {


  const token = localStorage.getItem('token')
  const headers = new Headers(options.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }


  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }


//   const options = {
//   method: 'POST',
//   body: 'Bonjour'
// }

  const res = await fetch(path,{
    ...options,
    headers
    }//deuxième argument est un objet qui permet de configurer ta requête HTTP.
  )   
  const data = await res.json().catch(() => null)

  // Token expiré ou invalide : on déconnecte et on renvoie vers la connexion
  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    throw new Error('Session expirée, veuillez vous reconnecter')
  }

  if (!res.ok) throw new Error(data?.error ?? 'Une erreur est survenue')
  return data as T
}