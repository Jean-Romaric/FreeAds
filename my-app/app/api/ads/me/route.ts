// app/api/ads/me/route.ts
import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const authUser = getAuthUser(request)

    const ads = await prisma.ad.findMany({
      where: {
        userId: authUser.userId,
        deletedAt: null
        // pas de filtre sur status ici — le propriétaire voit tout, y compris "en_attente"
      },
      include: { photos: true, category: true, location: true },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(ads)
  } catch (error) {
    console.error(error)
    if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}