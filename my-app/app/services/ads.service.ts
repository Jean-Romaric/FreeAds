import type { AdsResponse } from '@/app/types'

export async function getAds(limit = 16): Promise<AdsResponse> {
  const res = await fetch(`/api/ads?limit=${limit}`)
  if (!res.ok) {
    throw new Error('Impossible de charger les annonces')
  }
  return res.json()//on transforme la reponse en objet javacript
}