'use client'

import { useEffect, useState } from 'react'
import { getAds } from '@/app/services/ads.service'
import SearchBar from '@/components/ui/SearchBar'

export default function TestSearchPage() {
  const [result, setResult] = useState('Chargement…')

  useEffect(() => {
    getAds(5, { q: "Toyota Corolla 2018" })
      .then((data) => setResult(JSON.stringify(data, null, 2)))
      .catch((err) => setResult('Erreur : ' + err.message))
  }, [])

  return (
  <>


    <SearchBar/>
   {/* < pre className = "p-4 text-sm" >

      { result }
    
    </pre > */}


  </>
  )



   
}