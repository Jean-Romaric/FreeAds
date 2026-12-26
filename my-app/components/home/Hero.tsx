"use client"
import Link from 'next/link'
import SearchBar from '../ui/SearchBar'
import { Suspense } from 'react'

export default function Hero() {
  return (
    <section className="bg-stone-800 bg-cover bg-center"
      style={{ backgroundImage: "url('/next.svg')" }}
    >
      <div className="bg-stone-950/60">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight text-white sm:text-5xl">
            Achetez et vendez près de chez vous
          </h1>
          <p className="mt-4 max-w-xl text-lg text-stone-200">
            Téléphones, vêtements, véhicules, maison : chaque annonce est vérifiée avant publication.
          </p>
          <Suspense fallback={null}>
            <SearchBar />
          </Suspense>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/ads/new"
              className="rounded-lg bg-amber-400 px-5 py-3 font-semibold text-stone-900 hover:bg-amber-300"
            >
              Publier une annonce
            </Link>
            <Link
              href="#annonces"
              className="rounded-lg border border-white/70 px-5 py-3 font-semibold text-white hover:bg-white/10"
            >
              Parcourir les annonces
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}