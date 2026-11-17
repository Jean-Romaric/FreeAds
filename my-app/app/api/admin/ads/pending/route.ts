// app/api/admin/ads/pending/route.ts — liste des annonces en attente de validation
import { prisma } from '@/app/lib/prisma'
import { getAuthUser, requireAdmin } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const authUser = getAuthUser(request)
    requireAdmin(authUser)

    const pendingAds = await prisma.ad.findMany({
      where: { status: 'en_attente', deletedAt: null },
      include: {
        photos: true,
        category: true,
        location: true,
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'asc' }   // les plus anciennes en attente d'
      // abord// pense a l'heure
    })

    return NextResponse.json(pendingAds)
  } catch (error) {
    console.error(error)
    if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
      return NextResponse.json({ error: 'Réservé aux administrateurs' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}