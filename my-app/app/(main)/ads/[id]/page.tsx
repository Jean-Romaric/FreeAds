'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getAdById } from '@/app/services/ads.service'
import type { AdDetail } from '@/app/types'
import PhotoGallery from '@/components/ads/PhotoGallery'
import AdInfo from '@/components/ads/AdInfo'

export default function AdDetailPage() {
  const params = useParams()

  // params.id peut être un texte, une liste ou rien : on ne garde que le texte
  let id = ''
  if (typeof params.id === 'string') {
    id = params.id
  }

  const [ad, setAd] = useState<AdDetail | null>(null)//pourquoi on initialise ad a null??
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)//pourquoi on initialise error a null? celon moi l'erreur n'existe pas au depart ??

  useEffect(() => {
    let cancelled = false
    async function loadAd() {
      setAd(null)
      setError(null)//pourquoi mettre ces elament dans le useEffect a nuul encore ??
      setLoading(true)

      // On vérifie l'id avant d'appeler l'API : il doit contenir uniquement des chiffres
      if (/^\d+$/.test(id) === false) {
        setError("Cette annonce n'existe pas.")
        setLoading(false)
        return
      }

      try {
        const data = await getAdById(id)
        if (cancelled === false) {
          setAd(data)
          console.log(data)
        }
      } catch (err) {
        if (cancelled === false) {
          if (err instanceof Error) {
            setError(err.message)
          } else {
            setError('Une erreur est survenue')
          }
        }
      } finally {
        if (cancelled === false) {
          setLoading(false)
        }
      }
    }

    loadAd()

    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {loading && <p className="text-stone-500">Chargement…</p>}

      {error && (
        <div>
          <p className="text-red-700">{error}</p>
          <Link href="/" className="mt-3 inline-block font-medium text-emerald-800 hover:underline">
            Retour aux annonces
          </Link>
        </div>
      )}

      {ad && (
        <article className="grid gap-6 md:grid-cols-2">
          <PhotoGallery
            key={ad.id}
            photos={ad.photos}
            title={ad.title ? ad.title : 'Annonce'}
          />
          <AdInfo ad={ad} />
        </article>
      )}
    </div>
  )
}