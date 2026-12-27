'use client'

import { useSearchParams } from 'next/navigation'
import CategoriesSection from './CategoriesSection'
import HomeAds from './HomeAds'
import SearchResults from './SearchResults'
import FiltersPanel from '@/components/home/FiltersPanel'

const FILTER_NAMES = ['q', 'categoryId', 'locationId', 'minPrice', 'maxPrice', 'condition']
// Dans ton exemple, isSearching devient true. Le but de la boucle n'est pas de vérifier que tous les paramètres sont valides, mais de répondre à : y a-t-il au moins un vrai filtre dans l'adresse ?
export default function HomeContent() {
  const searchParams = useSearchParams()

  let isSearching = false

  for (let i = 0; i < FILTER_NAMES.length; i++) {
    const name = FILTER_NAMES[i]
    const value = searchParams.get(name)

    if (value !== null && value !== '') {
      isSearching = true
    }
  }

  if (isSearching) {
    return (
      <>
        <FiltersPanel />
        <SearchResults />
      </>
    )
  }

  return (
    <>
      <CategoriesSection />
      <HomeAds />
    </>
  )
}