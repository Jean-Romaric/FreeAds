import { getAuthUser } from "@/app/lib/auth"
import { prisma } from "@/app/lib/prisma"
import { NextResponse } from "next/server"



type Context = {
    params: Promise<{
        id: string
    }>
}
export async function GET(request: Request, context: Context) {
    try {
        const { id } = await context.params
        if (isNaN(Number(id))) {
            return NextResponse.json({ error: "Id invalide" }, { status: 400 })
        }

        const ad = await prisma.ad.findUnique({
            where: {
                id: Number(id),
                deletedAt: null,
                status: 'active',
            },
            omit: { rejectionReason: true },
            include: {
                photos: { orderBy: { id: 'asc' } },
                category: { select: { id: true, name: true } },
                location: { select: { id: true, ville: true } },
                user: {
                    select: { id: true, name: true, phone: true }//retourné le vendeur aussi sur detail annonce
                }
            },
        })
        if (!ad || ad.deletedAt !== null || ad.status !== 'active') {
            return NextResponse.json({ error: 'Annonce introuvable' }, { status: 404 })
        }

        if (!ad) {
            return NextResponse.json({ error: "Annonce pas trouvée" }, { status: 404 })
        }
        return NextResponse.json(ad);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
export async function PUT(request: Request, context: Context) {
    try {
        const authUser = getAuthUser(request) //est tu authentifier ?? , qui est tu ??, est tu le propritaire l"annonce ??, retourne le role et l'id
        const body = await request.json()
        const { id } = await context.params

        const existing = await prisma.ad.findUnique({ where: { id: Number(id) } })
        if (!existing) {
            return NextResponse.json({ error: 'Annonce non trouvée' }, { status: 404 })
        }
        if (existing.userId !== authUser.userId) {
            return NextResponse.json({ error: "Vous ne pouvez pas modifier cette annonce" }, { status: 403 })
        }
        const ad = await prisma.ad.update({
            where: { id: Number(id) },
            data: {
                // title: body.title,
                // price: body.price,
                // description: body.description,
                // condition: body.condition,
                ...(body.title !== undefined && { title: body.title }),
                ...(body.price !== undefined && { price: body.price }),
                ...(body.description !== undefined && { description: body.description }),
                ...(body.condition !== undefined && { condition: body.condition }),
                ...(body.photos !== undefined && {
                    photos: {
                        deleteMany: {},
                        create: body.photos.map((url: string) => ({ url: url }))
                    }
                }),
                ...(body.categoryId !== undefined && { categoryId: Number(body.categoryId) }),//Elle permet d'ajouter categoryId à l'objet data seulement si le client l'a envoyé dans sa requête sinon, elle n'ajoute rien du tout (pas même une clé avec undefined). 
                ...(body.locationId !== undefined && { locationId: Number(body.locationId) })
            },
            include: { photos: true, category: true, location: true }
        });
        return NextResponse.json(ad);
    } catch (error) {

        console.error(error);
        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: 'Annonce non trouvée' }, { status: 404 })
        }
        if (error instanceof Error && error.message === "ACCES NON AUTORISE") {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }

}
export async function DELETE(request: Request, context: Context) {
    try {
        const { id } = await context.params
        const authUser = getAuthUser(request);

        const existing = await prisma.ad.findUnique({ where: { id: Number(id) } })
        if (!existing || existing.deletedAt !== null) {
            return NextResponse.json({ error: 'Annonce non trouvée' }, { status: 404 })
        }
        if (existing.userId !== authUser.userId) {
            return NextResponse.json({ error: "'Accès refusé'" }, { status: 403 })
        }
        await prisma.ad.update({
            where: { id: Number(id) },
            data: { deletedAt: new Date() }
        })
        return NextResponse.json({ message: "Annonce suprimée" })
    } catch (error) {
        console.error(error)
        if (isPrismaNotFoundError(error)) {
            return NextResponse.json({ error: "Categories nom trouvée" }, { status: 404 })
        }
        if (error instanceof Error && error.message === "ACCES NON AUTORISE") {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
function isPrismaNotFoundError(error: unknown): error is { code: 'P2025' } {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025'
}