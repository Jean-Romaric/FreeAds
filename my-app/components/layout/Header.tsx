import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#12372A] text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Free<span className="text-[#F7A440]">Ads</span>
        </Link>

        {/* Recherche */}
        <form
          action="/annonces"
          method="GET"
          role="search"
          className="order-3 flex w-full flex-1 overflow-hidden rounded-lg bg-white md:order-none md:w-auto md:max-w-xl"
        >
          <input
            type="search"
            name="search"
            placeholder="Que cherchez-vous ?"
            aria-label="Rechercher une annonce"
            className="w-full px-4 py-2 text-sm text-gray-900 outline-none"
          />
          <button
            type="submit"
            className="bg-[#F7A440] px-4 text-sm font-semibold text-[#12372A] hover:bg-[#f9b35f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Rechercher
          </button>
        </form>

        {/* Navigation */}
        {/* TODO: quand AuthContext sera prêt, afficher "Mon compte" / "Déconnexion" si connecté */}
        <nav className="ml-auto flex items-center gap-2 text-sm">
          <Link
            href="/connexion"
            className="rounded-lg px-3 py-2 hover:bg-white/10"
          >
            Connexion
          </Link>
          <Link
            href="/inscription"
            className="rounded-lg px-3 py-2 hover:bg-white/10"
          >
            Inscription
          </Link>
          <Link
            href="/annonces/nouvelle"
            className="rounded-lg bg-[#F7A440] px-4 py-2 font-semibold text-[#12372A] hover:bg-[#f9b35f]"
          >
            Déposer une annonce
          </Link>
        </nav>
      </div>
    </header>
  );
}