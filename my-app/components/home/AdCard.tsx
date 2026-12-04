import Link from 'next/link'
import type { Ad } from '@/app/types'

const CONDITION_LABELS = {
  nouveau: 'Nouveau',
  bon_etat: 'Bon état',
  use: 'Usagé',
}

export default function AdCard({ ad }: { ad: Ad }) {
  const photo = ad.photos[0]?.url // le ?. sert a 
  // Devise à adapter si besoin
  const price =
    ad.price !== null ? `${ad.price.toLocaleString('fr-FR')} FCFA` : 'Prix non précisé'
  return (
    <Link
      href={`/ads/${ad.id}`}
      className="block overflow-hidden rounded-lg border border-stone-200 bg-white hover:border-emerald-700"
    >       

      <div className="aspect-[4/3] bg-stone-100">

        {photo ? (
          <img src={photo} alt={ad.title ?? 'Annonce'} className="h-full w-full object-cover" />  // object-cover veux dire quoi avec h-full w-full
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            Pas de photo
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="font-bold text-emerald-800">{price}</p>
        <p className="mt-1 line-clamp-2 text-stone-900">{ad.title}</p>
        <p className="mt-2 text-sm text-stone-500">
          {ad.location.ville}
          {ad.condition && ` · ${CONDITION_LABELS[ad.condition]}`} 
        </p>
      </div>
    </Link>
  )
}