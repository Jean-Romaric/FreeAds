'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { getAds } from '@/app/services/ads.service'
import type { Ad, AdFilters } from '@/app/types'
import AdCard from '../ads/AdCard'

export default function SearchResults() {
    const searchParams = useSearchParams()

    const [ads, setAds] = useState<Ad[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    // Les paramètres de l'adresse sous forme de texte : "q=iphone&categoryId=2"
    const paramsText = searchParams.toString()

    useEffect(() => {
        // Indicateur : cette recherche est-elle encore la dernière demandée ?
        let cancelled = false

        // 1. On lit les paramètres de l'adresse
        const params = new URLSearchParams(paramsText)

        // 2. On construit l'objet de filtres, en n'ajoutant que ce qui est rempli
        const filters: AdFilters = {}

        const q = params.get('q')
        if (q) {
            filters.q = q
        }

        const categoryId = params.get('categoryId')
        if (categoryId) {
            filters.categoryId = categoryId
        }

        const locationId = params.get('locationId')
        if (locationId) {
            filters.locationId = locationId
        }

        const minPrice = params.get('minPrice')
        if (minPrice && /^\d+$/.test(minPrice)) {
            filters.minPrice = minPrice
        }

        const maxPrice = params.get('maxPrice')
        if (maxPrice && /^\d+$/.test(maxPrice)) {
            filters.maxPrice = maxPrice
        }

        // "condition" doit être une des trois valeurs connues, sinon on l'ignore
        const condition = params.get('condition')
        if (condition === 'nouveau' || condition === 'bon_etat' || condition === 'use') {
            filters.condition = condition
        }

        // 3. On lance le chargement
        setLoading(true)
        setError(false)
        async function fetchAds() {
            try {
                const data = await getAds(16, filters)

                if (cancelled === false) {
                    setAds(data.ads)
                }
            } catch (error) {
                if (cancelled === false) {
                    setError(true)
                }
            } finally {
                if (cancelled === false) {
                    setLoading(false)
                }
            }
        }

        fetchAds()

        // getAds(16, filters).then((data) => {
        //     if (cancelled === false) {
        //       setAds(data.ads)
        //     }
        //   })
        //   .catch(() => {
        //     if (cancelled === false) {
        //       setError(true)
        //     }
        //   })
        //   .finally(() => {
        //     if (cancelled === false) {
        //       setLoading(false)
        //     }
        //   })

        // 4. Nettoyage : React l'exécute avant de relancer l'effet (ou si le composant disparaît)
        return () => {
            cancelled = true
        }
    }, [paramsText])

    return (
        <section className="mx-auto max-w-6xl px-4 py-10">
            <h2 className="text-2xl font-bold text-stone-900">Résultats de la recherche</h2>

            {loading && <p className="mt-4 text-stone-500">Chargement des résultats…</p>}

            {error && (
                <p className="mt-4 text-red-700">Impossible de charger les résultats. Réessayez.</p>
            )}

            {loading === false && error === false && ads.length === 0 && (
                <div className="mt-4">
                    <p className="text-stone-600">Aucune annonce ne correspond à votre recherche.</p>
                    <Link
                        href="/"
                        className="mt-3 inline-block font-medium text-emerald-800 hover:underline"
                    >
                        Réinitialiser la recherche
                    </Link>
                </div>
            )}

            {loading === false && error === false && ads.length > 0 && (
                <>
                    <p className="mt-2 text-sm text-stone-500">
                        {ads.length} {ads.length === 1 ? 'résultat' : 'résultats'}
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                        {ads.map((ad) => (
                            <AdCard key={ad.id} ad={ad} />
                        ))}
                    </div>
                </>
            )}
        </section>
    )
}