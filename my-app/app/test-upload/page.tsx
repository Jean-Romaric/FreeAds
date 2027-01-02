'use client'

import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { getSignature, uploadPhoto } from '@/app/services/upload.service'

export default function TestUploadPage() {
  const [message, setMessage] = useState('Choisissez une image')
  const [imageUrl, setImageUrl] = useState('')

  async function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (files === null || files.length === 0) {
      return
    }
    const file = files[0]

    setMessage('Envoi en cours…')
    setImageUrl('')

    try {
      const signature = await getSignature('ad')
      const url = await uploadPhoto(file, signature)
      setImageUrl(url)
      setMessage('Succès : ' + url)
    } catch (err) {
      if (err instanceof Error) {
        setMessage('Erreur : ' + err.message)
      } else {
        setMessage('Erreur inconnue')
      }
    }
  }

  return (
    <div className="p-6">
      <input type="file" accept="image/*" onChange={handleChange} />
      <p className="mt-4 break-all text-sm">{message}</p>
      {imageUrl && <img src={imageUrl} alt="Résultat" className="mt-4 max-w-xs" />}
    </div>
  )
}