'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { apiFetch } from '@/app/services/api'

type Props = {
  adId: number
  sellerId: number
}

// Ce que le backend renvoie quand la conversation est créée (ou existe déjà)
type ConversationResult = {
  id: number
}

export default function ContactButton(props: Props) {
  const router = useRouter()
  const auth = useAuth()

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleContact() {
    setError(null)
    setSubmitting(true) 

    try {
      const conversation = await apiFetch<ConversationResult>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ adId: props.adId }),
      })
      router.push('/messages/' + conversation.id)
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Une erreur est survenue')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // 1. On ne sait pas encore si l'utilisateur est connecté : on n'affiche rien
  if (auth.loading) { //On ne sait pas encore si l'utilisateur est connecté : on n'affiche rien, après quand auth.loading devient false c'est a dire que AuthContext a recuperer le token et user dans le localStorage La fonction ContactButton est réexécutée depuis le début.
    return null
  }

  // 2. Visiteur non connecté : lien vers la page de connexion
  if (auth.user === null) {
    return (
      <Link
        href="/login"
        className="mt-4 block w-full rounded-lg bg-emerald-800 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-700"
      >
        Se connecter pour contacter le vendeur
      </Link>
    )
  }

  // 3. C'est l'annonce de l'utilisateur connecté : pas de bouton
  if (auth.user.id === props.sellerId) {
    return <p className="mt-4 text-sm text-stone-500">Ceci est votre annonce.</p>
  }

  // 4. Un autre utilisateur connecté : le bouton
  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleContact}
        disabled={submitting}
        className="w-full rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {submitting ? 'Ouverture de la conversation…' : 'Contacter le vendeur'}
      </button>

      {error  && (
        <p role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}