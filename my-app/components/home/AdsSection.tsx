import type { Ad } from '@/app/types'
import AdCard from '../ads/AdCard'

type Props = {
  id?: string
  title: string
  ads: Ad[]
  loading?: boolean
}

export default function AdsSection({ id, title, ads, loading = false }: Props) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-10">
      <h2 className="text-2xl font-bold text-stone-900">{title}</h2>

      {loading && <p className="mt-4 text-stone-500">Je dois ajouter un squelleton pour les chargements</p>}
     
      {!loading && ads.length === 0 && (
        <p className="mt-4 text-stone-500">Aucune annonce pour le moment.</p>
      )}

      {ads.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {ads.map((ad) => (
            <AdCard key={ad.id} ad={ad} />
          ))}
        </div>
      )}
    </section>
  ) 
}