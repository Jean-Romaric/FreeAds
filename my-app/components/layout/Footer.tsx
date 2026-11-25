import Link from 'next/link'

const linkClass = 'text-stone-600 hover:text-emerald-800'

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-emerald-800">FreeAds</p>
          <p className="mt-2 max-w-xs text-sm text-stone-600">
            Publiez et trouvez des annonces près de chez vous, vérifiées avant publication.
          </p>
        </div>

        <div>
          <p className="font-semibold text-stone-900">Annonces</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/ads/new" className={linkClass}>Publier une annonce</Link></li>
            <li><Link href="/me/ads" className={linkClass}>Mes annonces</Link></li>
            <li><Link href="/favorites" className={linkClass}>Mes favoris</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-semibold text-stone-900">Compte</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/login" className={linkClass}>Connexion</Link></li>
            <li><Link href="/register" className={linkClass}>Inscription</Link></li>
            <li><Link href="/messages" className={linkClass}>Messages</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-200 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} FreeAds. Tous droits réservés.
      </div>
    </footer>
  )
}