import type { AdsResponse } from '@/app/types'
import type { AdFilters } from '@/app/types'
import type { AdDetail } from '@/app/types'



export async function getAds(limit = 16, filters: AdFilters = {}): Promise<AdsResponse> {
  const params = new URLSearchParams()
  if (filters.q) params.set("q", filters.q)
  if (filters.categoryId) params.set("categoryId", filters.categoryId)
  if (filters.locationId) params.set("locationId", filters.locationId)
  if (filters.minPrice) params.set("minPrice", filters.minPrice)
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice)
  if (filters.condition) params.set("condition", filters.condition)
  params.set('limit', String(limit))//set n'accepte que du text

  const res = await fetch(`/api/ads?${params.toString()}`)
  if (!res.ok) {
    throw new Error('Impossible de charger les annonces')
  }

  return res.json()//on transforme la reponse en objet javacript
}
  
export async function getAdById(id: string): Promise<AdDetail> {
  const res = await fetch('/api/ads/' + id)
  const data = await res.json().catch(() => null)

  if (res.ok === false) {//dans la reponse res.ok === false ??
    if (data && data.error) {
      throw new Error(data.error)
    }
    throw new Error("Impossible de charger l'annonce")
  }

  return data
}


////ici

import { apiFetch } from '@/app/services/api'
import type { CreateAdInput, CreatedAd } from '@/app/types'

export async function createAd(input: CreateAdInput): Promise<CreatedAd> {
  // 1. Les champs obligatoires : toujours envoyés
  const body: CreateAdInput = {
    title: input.title,
    description: input.description,
    categoryId: input.categoryId,
    locationId: input.locationId,
    photos: input.photos,
  }

  // 2. Les champs facultatifs : envoyés seulement s'ils existent
  if (input.price !== undefined) {
    body.price = input.price
  }
  if (input.condition !== undefined) {
    body.condition = input.condition
  }

  // 3. L'appel : apiFetch ajoute le token et lance une erreur avec le message du backend
  const ad = await apiFetch<CreatedAd>('/api/ads', {
    method: 'POST',
    body: JSON.stringify(body),
  })

  return ad
}