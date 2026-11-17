// app/api/admin/ads/[id]/validate/route.ts — valider une annonce
import { prisma } from '@/app/lib/prisma'
import { getAuthUser, requireAdmin } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

type Context = { params: Promise<{ id: string }> }

export async function PUT(request: Request, context: Context) {
  try {
    const authUser = getAuthUser(request)//verifier si la personne est authen
    requireAdmin(authUser)//verifier si c'est l'admin
    const { id } = await context.params

    const ad = await prisma.ad.findUnique({ where: { id: Number(id) } })
    if (!ad || ad.deletedAt !== null) {//si l'annonce trouver a un champs avec deletedAt === date alors dis que l'annonce est introuvable SINON reourne cet annonce
      return NextResponse.json({ error: 'Annonce introuvable' }, { status: 404 })
    }

    const updated = await prisma.ad.update({
      where: { id: Number(id) },
      data: {
        status: 'active',
        rejectionReason: null
      }
    })

    return NextResponse.json(updated)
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