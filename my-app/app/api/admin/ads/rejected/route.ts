// app/api/admin/ads/rejected/route.ts
import { prisma } from '@/app/lib/prisma'
import { getAuthUser, requireAdmin } from '@/app/lib/auth'
import { NextResponse } from 'next/server'





//Voir tout les annonces rejeté
export async function GET(request: Request) {
  try {
    const authUser = getAuthUser(request)
    requireAdmin(authUser)

    const rejectedAds = await prisma.ad.findMany({
      where: {
        deletedAt: null,
        status: 'en_attente',
        rejectionReason: { not: null }
      },
      include: {
        photos: true,
        category: true,
        location: true,
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(rejectedAds)
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
      return NextResponse.json({ error: 'Erreur' }, { status: 403 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}