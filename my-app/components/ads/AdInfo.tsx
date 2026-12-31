import type { AdDetail } from '@/app/types'
import { formatPrice, getConditionLabel, formatDate } from '@/app/lib/format'
import SellerCard from '../home/SellerCard'
import ContactButton from './ContactButton'

type Props = {
  ad: AdDetail
}

export default function AdInfo(props: Props) {
  const ad = props.ad

  // Valeurs de remplacement quand une information est absente
  let title = 'Annonce sans titre'
  if (ad.title) {
    title = ad.title
  }

  let city = 'Non précisée'
  if (ad.location.ville) {
    city = ad.location.ville
  }

  let category = 'Non précisée'
  if (ad.category.name) {
    category = ad.category.name
  }

  let description = 'Aucune description.'
  if (ad.description) {
    description = ad.description
  }

  const conditionLabel = getConditionLabel(ad.condition)

  return (
    <div>
      <p className="text-2xl font-bold text-emerald-800">{formatPrice(ad.price)}</p>
      <h1 className="mt-2 text-2xl font-bold text-stone-900">{title}</h1>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-stone-500">Catégorie</dt>
        <dd className="text-stone-900">{category}</dd>

        <dt className="text-stone-500">Ville</dt>
        <dd className="text-stone-900">{city}</dd>

        {conditionLabel !== '' && (
          <>
            <dt className="text-stone-500">État</dt>
            <dd className="text-stone-900">{conditionLabel}</dd>
          </>
        )}

        <dt className="text-stone-500">Publiée le</dt>
        <dd className="text-stone-900">{formatDate(ad.createdAt)}</dd>
      </dl>

      <h2 className="mt-6 font-semibold text-stone-900">Description</h2>
      <p className="mt-1 whitespace-pre-line text-stone-700">{description}</p>

      <SellerCard name={ad.user.name} picture={ad.user.picture} />
        <ContactButton adId={ad.id} sellerId={ad.user.id} />
    </div>
  )
}