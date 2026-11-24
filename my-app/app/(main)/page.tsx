import Link from "next/link";
import { prisma } from "../lib/prisma";
// import AdsSection from "../components/home/AdsSection";

// Données toujours fraîches
export const dynamic = "force-dynamic";

const adSelect = {
  id: true,
  title: true,
  price: true,
  createdAt: true,
  photos: { select: { url: true }, take: 1 },
  location: { select: { name: true } },
} as const;

const LIMIT = 8;

export default async function HomePage() {
//   const [categories, recentAds] = await Promise.all([
//     prisma.category.findMany({ orderBy: { name: "asc" } }),
//     prisma.ad.findMany({
//       where: { status: "active" },
//       orderBy: { createdAt: "desc" },
//       take: LIMIT,
//       select: adSelect,
//     }),
//   ]);

  // Anciennes annonces : les plus vieilles, sans reprendre celles déjà affichées
//   const oldAds = await prisma.ad.findMany({
//     where: { status: "active", id: { notIn: recentAds.map((a) => a.id) } },
//     orderBy: { createdAt: "asc" },
//     take: LIMIT,
//     select: adSelect,
//   });

  return (
    <>
      {/* 1. Hero */}
      <section className="relative isolate overflow-hidden bg-[#12372A]">
        {/* Place ton image dans public/images/hero.jpg */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero.jpg"
          alt=""
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40"
        />
        <div className="mx-auto flex min-h-[420px] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Achetez et vendez près de chez vous
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">
            Des milliers d'annonces gratuites, de l'électronique à l'immobilier.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/annonces"
              className="rounded-lg bg-[#F7A440] px-6 py-3 font-semibold text-[#12372A] hover:bg-[#f9b35f]"
            >
              Voir les annonces
            </Link>
            <Link
              href="/annonces/nouvelle"
              className="rounded-lg border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10"
            >
              Déposer une annonce
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Catégories : une seule ligne horizontale, défilement de gauche à droite */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h2 className="mb-6 text-2xl font-bold tracking-tight">Catégories</h2>
{/* 
        {categories.length === 0 ? (
          <p className="text-gray-500">Aucune catégorie disponible.</p>
        ) : (
          <ul className="flex snap-x gap-4 overflow-x-auto pb-3">
            {categories.map((cat) => (
              <li key={cat.id} className="snap-start">
                <Link
                  href={`/annonces?categoryId=${cat.id}`}
                  className="flex h-28 w-40 flex-col items-center justify-center gap-2 rounded-xl bg-white px-3 text-center ring-1 ring-black/5 transition-colors hover:bg-[#12372A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12372A]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7A440]/20 text-lg font-bold text-[#12372A]">
                    {cat.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="line-clamp-2 text-sm font-medium">
                    {cat.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )} */}
      </section>

      {/* 3. Annonces les plus récentes */}
      {/* <AdsSection
        title="Annonces récentes"
        description="Les dernières annonces publiées."
        ads={recentAds}
        href="/annonces?order=recent"
      /> */}

      {/* 4. Anciennes annonces */}
      {/* <AdsSection
        title="Anciennes annonces"
        description="Des annonces publiées il y a plus longtemps, toujours disponibles."
        ads={oldAds}
        href="/annonces?order=oldest"
        emptyText="Pas d'anciennes annonces pour le moment."
      /> */}
    </>
  );
}