import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'


type Context = {
    params: Promise<{
        id: string
    }>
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
        // if (isPrismaNotFoundError(error)) {
        //     return NextResponse.json({ error: "Localisation nom trouvée" }, { status: 404 })
        // } ==> utilisé dans DELETE et UPDATE
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }

}
function isPrismaNotFoundError(error: unknown): error is { code: 'P2025' } {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025'
}


export async function PUT(request: Request, context: Context) {
    try {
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

        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: "Localisation nom trouvée" }, { status: 404 })
        }
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}

export async function DELETE(request: Request, context: Context) {

    try {
        const { id } = await context.params

        await prisma.location.delete({
            where: { id: Number(id) }
        });
        return NextResponse.json({ message: "Localisation supprimée" })
    } catch (error) {

        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: "Localisation nom trouvée" }, { status: 404 })
        }
        return NextResponse.json({ error: "Erreur server" }, { status: 500 });
    }
}