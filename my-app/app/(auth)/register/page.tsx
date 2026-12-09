'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { registerRequest } from '@/app/services/auth.service'
import Field from '@/components/ui/Field'

export default function RegisterPage() {
    const router = useRouter()
    const { login } = useAuth()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError(null)

        // Vérifications rapides côté navigateur (le backend revérifie tout)
        if (name.trim().length < 2) {
            setError('Le nom doit contenir au moins 2 caractères')
            return
        }
        if (password.length < 8) {
            setError('Le mot de passe doit contenir au moins 8 caractères')
            return
        }
        if (password !== confirm) {
            setError('Les deux mots de passe ne sont pas identiques')
            return
        }

        setSubmitting(true)
        try {
            const { token, user } = await registerRequest({
                name: name.trim(),
                email: email.trim(),
                password,
                phone: phone.trim() || undefined,
            })
            login(token, user)
            router.push('/')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Une erreur est survenue')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <>
            <h1 className="text-2xl font-bold text-stone-900">Créer un compte</h1>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <Field id="name" label="Nom" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
                <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                <Field id="phone" label="Téléphone (facultatif)" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <Field id="password" label="Mot de passe (8 caractères minimum)" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                <Field id="confirm" label="Confirmer le mot de passe" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />

                {error && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                    {submitting ? 'Création du compte…' : 'Créer mon compte'}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-stone-600">
                Vous avez déjà un compte ?{' '}
                <Link href="/login" className="font-medium text-emerald-800 hover:underline">
                    Se connecter
                </Link>
            </p>
        </>
    )
}