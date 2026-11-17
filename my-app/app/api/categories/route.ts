import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth'
import { requireAdmin } from '@/app/lib/auth'


export async function GET() {
    try {
        const categories = await prisma.category.findMany({
            where: { deletedAt: null }
        });
        return NextResponse.json(categories);
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}
//suel l'admin peut ajouter les catégories
export async function POST(request: Request): Promise<Response> {
    try {
        const authUser = getAuthUser(request)
        requireAdmin(authUser)
        const body: { name?: string } = await request.json();
        if (!body.name) {
            return NextResponse.json({ error: 'Le nom est requis' }, { status: 400 })
        }
        const category = await prisma.category.create({ data: { name: body.name } });
        return NextResponse.json(category, { status: 201 })
    } catch (error) {
        if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
            return NextResponse.json({ error: 'Réservé aux administrateurs' }, { status: 403 })
        }
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}
//je dois faire une restiction sul l'admin peut supprimer les catégories
export async function DELETE(request: Request) {
    try {
        const authUser = getAuthUser(request)
        requireAdmin(authUser)

        const result = await prisma.category.updateMany({
            where: { deletedAt: null },
            data: { deletedAt: new Date() }
        })

        return NextResponse.json({
            message: "Tout categories supprimées",
            deletedCount: result.count
        })
    } catch (error) {
        if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
            return NextResponse.json(
                { error: 'Erreur ' },
                { status: 403 }
            )
        }

        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
        }

        console.error(error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}