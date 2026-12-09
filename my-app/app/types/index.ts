export type Category = {
  id: number
  name: string | null
}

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