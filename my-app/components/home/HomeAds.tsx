'use client'

import { useEffect, useState } from 'react'
import { getAds } from '@/app/services/ads.service'
import type { Ad } from '@/app/types'
import AdsSection from './AdsSection'
import { AdFilters } from '@/app/types'

const PER_SECTION = 8

export default function HomeAds() {
  const [ads, setAds] = useState<Ad[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)


  useEffect(() => {
    // Une seule requête : les 8 premières = récentes, les 8 suivantes = plus anciennes
    const loadAds = async () => {
      try {
        const data = await getAds(PER_SECTION * 2)
        setAds(data.ads)
        console.log(data)
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    loadAds()
  }, [])

  if (error) { // voici l'erreur stylisé ici
    return (
      <p className="mx-auto max-w-6xl px-4 py-10 text-red-700">
        Impossible de charger les annonces.
      </p>
    )
  }

  const recent = ads.slice(0, PER_SECTION)
  const older = ads.slice(PER_SECTION)

  return (
    <>
      <AdsSection id="annonces" title="Annonces récentes" ads={recent} loading={loading} />

      {older.length > 0 && <AdsSection title="Annonces plus anciennes" ads={older} />}
    </>
  )
}