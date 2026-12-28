'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getAdById } from '@/app/services/ads.service'
import type { AdDetail } from '@/app/types'

const CONDITION_LABELS = {
  nouveau: 'Nouveau',
  bon_etat: 'Bon état',
  use: 'Usagé',
}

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

  // Textes calculés seulement quand l'annonce est chargée
  let price = ''
  let publishedDate = ''
  if (ad) {
    if (ad.price !== null) {
      price = ad.price.toLocaleString('fr-FR') + ' FCFA'
    } else {
      price = 'Prix non précisé'
    }
    publishedDate = new Date(ad.createdAt).toLocaleDateString('fr-FR')
  }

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
          <div className="aspect-[4/3] overflow-hidden rounded-lg bg-stone-100">
            {ad.photos.length > 0 ? (
              <img
                src={ad.photos[0].url}//[{id:1, url:https}, {id:2, url:https}]
                alt={ad.title ? ad.title : 'Photo de l\'annonce'}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-stone-400">
                Pas de photo
              </div>
            )}
          </div>

          <div>
            <p className="text-2xl font-bold text-emerald-800">{price}</p>
            <h1 className="mt-2 text-2xl font-bold text-stone-900">{ad.title}</h1>

            <p className="mt-2 text-sm text-stone-500">
              {ad.location.ville} · {ad.category.name}
            </p>
            {ad.condition && (
              <p className="mt-1 text-sm text-stone-500">État : {CONDITION_LABELS[ad.condition]}</p>
            )}
            <p className="mt-1 text-sm text-stone-500">Publiée le {publishedDate}</p>

            <h2 className="mt-6 font-semibold text-stone-900">Description</h2>
            <p className="mt-1 whitespace-pre-line text-stone-700">
              {ad.description ? ad.description : 'Aucune description.'}
            </p>

            <p className="mt-6 text-sm text-stone-600">
              Vendeur : {ad.user.name ? ad.user.name : 'Utilisateur'}
            </p>
          </div>
        </article>
      )}
    </div>
  )
}