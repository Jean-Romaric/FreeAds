import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth'
import { requireAdmin } from '@/app/lib/auth'

type Context = {
    params: Promise<{
        id: string
    }>
}

function isPrismaNotFoundError(error: unknown): error is { code: 'P2025' } {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025'
}

export async function GET(request: Request, context: Context) {

    try {
        const { id } = await context.params;
        const location = await prisma.location.findUnique({
            where: { id: Number(id) }
        });

        if (!location) {
            return NextResponse.json({ error: "Localisation non trouvée" }, { status: 404 })
        }

        return NextResponse.json(location);

    } catch (error) {
        console.error(error)
        // if (isPrismaNotFoundError(error)) {
        //     return NextResponse.json({ error: "Localisation nom trouvée" }, { status: 404 })
        // } ==> utilisé dans DELETE et UPDATE
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}

//seul l'admin peut modifier  une localisation
export async function PUT(request: Request, context: Context) {
    try {
        const authUser = getAuthUser(request)
        requireAdmin(authUser)
        const body = await request.json()
        const { id } = await context.params

        if (!body.ville) {
            return NextResponse.json({ error: "Entrez un nom de ville" }, { status: 400 });
        }

        if (body.ville.trim() == " ") {
            return NextResponse.json({ error: "Entrez un nom de ville valide" }, { status: 400 });
        }

        const location = await prisma.location.update({
            where: { id: Number(id) },
            data: { ville: body.ville }
        })

        return NextResponse.json(location);

    } catch (error) {
        if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
            return NextResponse.json({ error: 'Réservé aux administrateurs' }, { status: 403 })
        }
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: "Localisation nom trouvée" }, { status: 404 })
        }
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}

// seul l'admin peut supprimer une localisation
export async function DELETE(request: Request, context: Context) {

    try {
        const authUser = getAuthUser(request)
        requireAdmin(authUser)
        const { id } = await context.params
        const existing = await prisma.location.findUnique({ where: { id: Number(id) } })
        if (!existing || existing.deletedAt !== null) {
            return NextResponse.json({ error: 'Localisation non trouvée' }, { status: 404 })
        }

        await prisma.location.update({
            where: { id: Number(id) },
            data: { deletedAt: new Date() }
        })

        return NextResponse.json({ message: "Localisation supprimée" })
    } catch (error) {
        if (error instanceof Error && error.message === 'FORBIDDEN_NOT_ADMIN') {
            return NextResponse.json({ error: 'Réservé aux administrateurs' }, { status: 403 })
        }
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: "Localisation nom trouvée" }, { status: 404 })
        }
        return NextResponse.json({ error: "Erreur server" }, { status: 500 });
    }
}