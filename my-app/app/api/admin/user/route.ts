//Voir tous les users
import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth'
import { requireAdmin } from '@/app/lib/auth'


//* A ajouter des recherches sur les users, par nom, par email, 
export async function GET(request: Request,) {
    try {
        //1 voir les users connecter
        const authUser = getAuthUser(request)
        requireAdmin(authUser)
        const user = await prisma.user.findMany({
            where: { deletedAt: null },
            select: { picture: true, name: true, email: true, }
        })

        return NextResponse.json(user, { status: 200 })
    } catch (error) {
        if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
            return NextResponse.json({ error: 'Réservé aux administrateurs' }, { status: 403 })
        }
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
