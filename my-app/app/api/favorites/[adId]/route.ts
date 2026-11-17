import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'
import { error } from 'console'


type Context = {
    params: Promise<{
        adId: string
    }>
}
//Il manque voir un favori
export async function GET(reqest: Request, context: Context) {
    try {
        const authUser = getAuthUser(reqest)
        const { adId } = await context.params

        const favorite = await prisma.favorite.findUnique({
            where: {
                deletedAt: null,
                userId_adId: {
                    userId: authUser.userId,
                    adId: Number(adId)
                },
            },
            include: {
                ad: {
                    include: {
                        photos: true,
                        category: true,
                        location: true

                    }
                }
            }
        })
        return NextResponse.json(favorite, { status: 200 })
        // const favorite = await prisma.favorite.findUnique({
        //     where: { id: Number(id) }
        // });

    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Erreur serve" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }
}

// DELETE /api/favorites/5 → retirer l'annonce 5 de mes favoris
export async function DELETE(request: Request, context: Context) {
    try {
        // const body = await request.json();
        const { adId } = await context.params;

        // 1)veriifer si l'adId est valide
        if (isNaN(Number(adId))) {
            return NextResponse.json({ error: "adID invalide" }, { status: 400 })
        }
        //2)verifier si l'utilisateur est connecté
        const authUser = getAuthUser(request)


        //3)avant de retirer  verifie si l'annonce existe deja dansla tb favoris 
        //3)et que l'utilisateur a deja mis en favorie (utilisation de la clé composite)
        const existing = await prisma.favorite.findUnique({
            where: {
                userId_adId: {
                    userId: authUser.userId,
                    adId: Number(adId)
                }

            }
        })

        if (!existing || existing.deletedAt !== null ) {
            return NextResponse.json({ error: "Ce favori n\'existe pas" }, { status: 404 })
        }
        //4)Supprimer l'annonce
        await prisma.favorite.update({
            where: {
                userId_adId: {
                    userId: authUser.userId,
                    adId: Number(adId)
                }
            },
            data: { deletedAt: new Date() }
        })
        return NextResponse.json({ error: "Annonce retiré des favories" })

    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Server Erreur" }, { status: 500 })
    }
}