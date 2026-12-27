'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { Suspense } from 'react'
import SearchBar from '../ui/SearchBar'

const linkClass = 'px-2 py-2 text-stone-700 hover:text-emerald-800'

export default function Header() {
  const { user, loading, logout } = useAuth()

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-emerald-800">
          FreeAds
        </Link>
        <Suspense fallback={null}>
            <SearchBar />
          </Suspense>

        <nav className="flex flex-wrap items-center justify-end gap-1 text-sm">
          <Link
            href="/ads/new"
            className="rounded-lg bg-amber-400 px-3 py-2 font-semibold text-stone-900 hover:bg-amber-300"
          >
            Publier une annonce
          </Link>

          {!loading && !user && ( //true, true <=> pas de chargement, ya d'utilisateur connecter
            <>
              <Link href="/login" className={linkClass}>
                Connexion
              </Link>
              <Link
                href="/register"
                className="rounded-lg border border-stone-300 px-3 py-2 text-stone-700 hover:border-emerald-800"
              >
                Inscription
              </Link>
            </>
          )}

          {!loading && user && (
            <>
              <Link href="/favorites" className={linkClass}>
                Favoris
              </Link>
              <Link href="/messages" className={linkClass}>
                Messages
              </Link>
              <Link href="/me/ads" className={linkClass}>
                Mes annonces
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className={linkClass}>
                  Administration
                </Link>
              )}
              <button onClick={logout} className={linkClass}>
                Déconnexion
              </button>
            </>
          )}          
        </nav>
      </div>
    </header>
  )
}