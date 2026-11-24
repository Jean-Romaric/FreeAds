import Link from "next/link";

const columns = [
  {
    title: "Acheter",
    links: [
      { label: "Toutes les annonces", href: "/annonces" },
      { label: "Catégories", href: "/categories" },
      { label: "Mes favoris", href: "/favoris" },
    ],
  },
  {
    title: "Vendre",
    links: [
      { label: "Déposer une annonce", href: "/annonces/nouvelle" },
      { label: "Mes annonces", href: "/mes-annonces" },
      { label: "Conseils de vente", href: "/conseils" },
    ],
  },
  {
    title: "FreeAds",
    links: [
      { label: "À propos", href: "/a-propos" },
      { label: "Conditions d'utilisation", href: "/conditions" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#12372A] text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <p className="text-xl font-bold text-white">
            Free<span className="text-[#F7A440]">Ads</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">
            Achetez et vendez près de chez vous, gratuitement.
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="font-semibold text-white">{col.title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs">
        © {new Date().getFullYear()} FreeAds. Tous droits réservés.
      </div>
    </footer>
  );
}