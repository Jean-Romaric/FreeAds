import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'


type Context = {
    params: Promise<{
        id: string
    }>
}


//context (un objet qui contient, entre autres, params
export async function GET(request: Request, context: Context) {

    try {
        const { id } = await context.params
        const category = await prisma.category.findUnique({
            where: { id: Number(id) }
        });

        if (!category) {
            return NextResponse.json({ error: 'categorie pas trouvée' }, { status: 404 })
        }

        return NextResponse.json(category)
    } catch (error) {

        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: "Categories nom trouvée" }, { status: 404 })
        }
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })

    }

}


export async function PUT(request: Request, context: Context) {
    try {
        const body = await request.json();
        const { id } = await context.params; //id chaine de caractère.

        const category = await prisma.category.update({
            where: { id: Number(id) },
            data: { name: body.name }
        });

        return NextResponse.json(category);
    } catch (error) {

        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: 'Catégorie non trouvée' }, { status: 404 })
        }

        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}



export async function DELETE(request: Request, context: Context) {
    try {
        const { id } = await context.params

        await prisma.category.delete({
            where: { id: Number(id) }
        })

        return NextResponse.json({ message: "Categorie supprimée" });

    } catch (error) {

        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: "Categories nom trouvée" }, { status: 404 })
        }
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }
}


function isPrismaNotFoundError(error: unknown): error is { code: 'P2025' } {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025'
}