'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { loginRequest } from '@/app/services/auth.service'
import Field from '@/components/ui/Field'

export default function LoginPage() {
  const router = useRouter()
  const auth = useAuth()// useAuth retourne login
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {

    e.preventDefault()//sert a empecher quel comportement par defaut 
    //avec un formulaire ??
    setError(null)

    setSubmitting(true)
    try {
      const response = await loginRequest(email.trim(), password)
      //response ={
      //token: dbnkasjdnbkj,
      //user:{
      //id:"1O"
      //email:"jeanakpoue6@gmail.com"
      //name:"jfbbkssssnJDJ",
      //}
      //}
      auth.login(response.token, response.user)
      router.push('/')
    } catch (err) {
      // setError(err instanceof Error ? err.message : 'Une erreur est survenues')
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Une erreur est survenue')
      }
    } finally {
      setSubmitting(false)
    }

  }

  return (
    <>
      <h1 className="text-2xl font-bold text-stone-900">Connexion</h1>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder='email'
          required
          maxLength={100}
          value={email}
          onChange={(e) => setEmail(e.target.value)}// veux dire quuoi ?? et le e aussi
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
        />
        <Field
          id="password"
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
          placeholder='Password'
          required
          maxLength={1000}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
        />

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
          {submitting ? 'Connexion en cours…' : 'Se connecter'}
        </button>
      </form>

      <div className="mt-5 space-y-2 text-center text-sm text-stone-600">
        <p>
          <Link href="/forgot-password" className="text-emerald-800 hover:underline">
            Mot de passe oublié ?
          </Link>
        </p>
        <p>
          Pas encore de compte ?{' '}
          <Link href="/register" className="font-medium text-emerald-800 hover:underline">
            Créer un compte
          </Link>
        </p>
      </div>
    </>
  )
}