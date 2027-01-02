
export type Ad = {  
  id: number
  title: string | null
  price: number | null
  condition: 'nouveau' | 'bon_etat' | 'use' | null
  createdAt: string
  photos: { id: number; url: string }[]
  category: { id: number; name: string | null }
  location: { id: number; ville: string | null }
  user: { id: number; name: string | null; picture: string | null }
}

export type AdsResponse = {
  ads: Ad[]
  nextCursor: number | null
  hasMore: boolean
}

export type AuthUser = {
  id: number
  email: string
  name: string | null
  role: 'user' | 'admin'
}

export type Category = {
  id: number
  name: string | null
}

export type LocationItem = {
  id: number,
  ville: string | null
}

export type AdFilters = {
  q?: string //q: string	Obligatoire, doit être une chaîne, q?:Facultatif, si présent doit être une chaîne
  categoryId?: string
  locationId?: string
  minPrice?: string
  maxPrice?: string
  condition?: 'nouveau' | 'bon_etat' | 'use'
}

export type AdDetail = {
  id: number
  title: string | null//pour null, cela veut dire que le titre n'est pas obligé ??
  price: number | null
  description: string | null
  condition: 'nouveau' | 'bon_etat' | 'use' | null
  createdAt: string
  photos: { id: number; url: string }[]
  category: { id: number; name: string | null }
  location: { id: number; ville: string | null }
  user: { id: number; name: string | null; picture: string | null }
}


export type UploadSignature = {
  signature: string
  timestamp: number
  folder: string
  allowedFormats?: string // j'ai mis de façons facultative parceque mon backend ne renvoie pa çela.
  apiKey: string
  cloudName: string
}

export type CreateAdInput = {
  title: string
  description: string
  categoryId: number
  locationId: number
  photos: string[]
  price?: number
  condition?: 'nouveau' | 'bon_etat' | 'use'
}

export type CreatedAd = {
  id: number
  title: string | null
  status: 'en_attente' | 'active' | 'vendue'
}