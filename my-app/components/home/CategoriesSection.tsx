'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getCategories } from '@/app/services/categories.service'
import type { Category } from '@/app/types'

export default function CategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h2 className="text-2xl font-bold text-stone-900">Parcourir par catégorie</h2>

      {loading && <p className="mt-4 text-stone-500">Chargement des catégories…</p>}
      {error && <p className="mt-4 text-red-700">Impossible de charger les catégories.</p>}
      {!loading && !error && categories.length === 0 && (
        <p className="mt-4 text-stone-500">Aucune catégorie pour le moment.</p>
      )}

      {categories.length > 0 && (
        <div className="mt-5 flex snap-x gap-3 overflow-x-auto pb-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/?categoryId=${category.id}`}
              className="flex w-40 shrink-0 snap-start flex-col gap-3 rounded-lg border border-stone-200 bg-white p-4 hover:border-emerald-700"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-800 text-lg font-bold text-white">
                {category.name?.charAt(0).toUpperCase()}
              </span>
              <span className="font-medium text-stone-900">{category.name}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}