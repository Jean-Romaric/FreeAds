'use client'

import { useEffect, useState } from 'react'
import { getLocations } from '@/app/services/locations.service'

export default function TestLocations() {
  const [result, setResult] = useState('Chargement…')

  useEffect(() => {
    getLocations()
      .then((data) => setResult(JSON.stringify(data, null, 2)))
      .catch((err) => setResult('Erreur : ' + err.message))
  }, [])

  return <pre className="p-4 text-sm">{result}</pre>
}   