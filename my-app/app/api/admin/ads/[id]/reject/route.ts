// app/api/admin/ads/[id]/reject/route.ts
import { prisma } from '@/app/lib/prisma'
import { getAuthUser, requireAdmin } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

type Context = {
    params: Promise<{
        id: string
    }>
}

export async function PUT(request: Request, context: Context) {
    try {
        const authUser = getAuthUser(request)
        requireAdmin(authUser)
        const { id } = await context.params
        const body = await request.json()  //body.reason.trim() pour enlever les espace de trop fin et debut de chaine de caractere

        if (!body.reason || typeof body.reason !== 'string' || body.reason.trim() === '') {
            return NextResponse.json({ error: 'Un motif de rejet est requis' }, { status: 400 })
        }

        const ad = await prisma.ad.findUnique({ where: { id: Number(id) } })
        if (!ad || ad.deletedAt !== null) {
            return NextResponse.json({ error: 'Annonce introuvable' }, { status: 404 })
        }

        const updated = await prisma.ad.update({
            where: { id: Number(id) },
            data: {
                status: 'en_attente',           // reste en attente (pas encore validée)
                rejectionReason: body.reason.trim()
            }
        })

        return NextResponse.json(updated)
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