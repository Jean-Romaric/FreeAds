// app/api/admin/ads/[id]/route.ts
import { prisma } from '@/app/lib/prisma'
import { getAuthUser, requireAdmin } from '@/app/lib/auth'
import { NextResponse } from 'next/server'




type Context = {
  params: Promise<{ id: string }>
}


//Supprimer une annonce rejetée
export async function DELETE(request: Request, context: Context) {
  try {
    const authUser = getAuthUser(request)
    requireAdmin(authUser)
    const { id } = await context.params

    if (isNaN(Number(id))) {
      return NextResponse.json({ error: 'Id invalide' }, { status: 400 })
    }

    const ad = await prisma.ad.findUnique({ where: { id: Number(id) } })

    if (!ad || ad.deletedAt !== null) {
      return NextResponse.json({ error: 'Annonce introuvable' }, { status: 404 })
    }

    // Garde-fou : l'admin ne supprime ici que les annonces déjà rejetées
    if (ad.status !== 'en_attente' || ad.rejectionReason === null) {
      return NextResponse.json(
        { error: 'Seules les annonces rejetées peuvent être supprimées par cette route' },
        { status: 409 }
      )
    }

    await prisma.ad.update({
      where: { id: Number(id) },
      data: { deletedAt: new Date() }
    })

    return NextResponse.json({ message: 'Annonce rejetée supprimée' })
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
      return NextResponse.json({ error: 'Réservé aux administrateurs' }, { status: 403 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}