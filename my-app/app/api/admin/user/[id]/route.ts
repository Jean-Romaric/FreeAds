import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth'
import { requireAdmin } from '@/app/lib/auth'

type Context = {
    params: Promise<{
        id: string
    }>
}

//voir profil d'un user
export async function GET(request: Request, context: Context) {
    try {
        //1 voir user connecter
        const authUser = getAuthUser(request)
        requireAdmin(authUser)
        //2 recuperer son id dans l'url de requet

        const { id } = await context.params
        if (isNaN(Number(id))) {
            return NextResponse.json({ error: "Id Invalide" }, { status: 400 })
        }
        const user = await prisma.user.findUnique({
            where: { id: Number(id), deletedAt: null },
            select: { picture: true, name: true, email: true, }
        })
        if (!user) { //3 voir si existe en base
            return Response.json({ error: "Erreur" }, { status: 404 })
        }
        return NextResponse.json(user, { status: 200 })
        //4recuperer ses infos en base aec son id
    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
//Supprimer un user
export async function DELETE(request: Request, context: Context) {
    try {
        //1 verifier que user est authentifié
        const authUser = getAuthUser(request)
        requireAdmin(authUser)

        const { id } = await context.params
        //2 verifier qu'il existe en base
        const user = await prisma.user.findUnique({
            where: { id: Number(id) }
        })
        if (!user || user.deletedAt !== null) {
            return NextResponse.json({ error: "Erreur" }, { status: 404 })
        }
        //3 le supprimeeer et envoyer une reponse
        await prisma.user.update({
            where: { id: Number(id) },
            data: { deletedAt: new Date() }
        })
        return NextResponse.json("Utilisateur sipprimé")
    } catch (error) {
        console.error(error)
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

