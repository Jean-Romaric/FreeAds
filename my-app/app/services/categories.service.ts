import type { Category } from '@/app/types'

export async function getCategories(): Promise<Category[]> {
  const res = await fetch('/api/categories')
  if (!res.ok) throw new Error('Impossible de charger les catégories')
  return res.json()
}