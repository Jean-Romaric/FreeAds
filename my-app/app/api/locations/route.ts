import { prisma } from '@/app/lib/prisma'
import { error } from 'console';
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth'
import { requireAdmin } from '@/app/lib/auth'



export async function GET() {

    try {
        const location = await prisma.location.findMany({
            where: { deletedAt: null }
        });
        return NextResponse.json(location);
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }

}
//seul l'admin peut ajoutes les localisations
export async function POST(request: Request) {
    try {
        const authUser = getAuthUser(request)
        requireAdmin(authUser)
        const body = await request.json();
        if (!body.ville) {
            return NextResponse.json({ error: "La ville est requis" }, { status: 400 })
        }
        if (body.ville.trim() == " ") {
            return NextResponse.json({ error: "Le nom de ville est requis" }, { status: 400 })
        }

        const location = await prisma.location.create({
            data: { ville: body.ville }
        })
        return NextResponse.json(location);
    } catch (error) {
        if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
            return NextResponse.json({ error: 'Erreur' }, { status: 403 })
        }
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }
}

//Danger//
//Seul l'admin peut supprimer les localisations
export async function DELETE(request: Request) {
    try {
        const authUser = getAuthUser(request)
        requireAdmin(authUser)

        const result = await prisma.location.updateMany({
            where: { deletedAt: null },
            data: { deletedAt: new Date() }
        })

        return NextResponse.json({
            message: 'Localisations supprimées',
            deletedCount: result.count
        })
    } catch (error) {
        if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
            return NextResponse.json(
                { error: 'Réservé aux administrateurs' },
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
function isPrismaNotFoundError(error: unknown): error is { code: 'P2025' } {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025'
}