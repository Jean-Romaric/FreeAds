import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

export async function GET(request: Request) { //recuperer mes favories
    try {
        const authUser = getAuthUser(request);
        const favorites = await prisma.favorite.findMany({
            where: {
                userId: authUser.userId,
                deletedAt: null
            },
            include: {
                ad: {
                    include: {
                        photos: true,
                        category: true,
                        location: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        })
        
        return NextResponse.json(favorites);

    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })//401 :PAs connecté du tout
        }
        console.error(error)
        return NextResponse.json({ error: "Serveur Error" }, { status: 500 })
    }
}

export async function POST(request: Request) {//ajouter une annonce aux favoris
    try {
        //userId_adId estune clé composite
        const authUser = getAuthUser(request);
        const body = await request.json()
        // console.log(body);
        if (!body.adId) {
            //body{
            //adId:5
            //}
            return NextResponse.json({ error: 'adId est requis' })
        }
        if (isNaN(Number(body.adId))) {
            return NextResponse.json({ error: 'adId doit être un nombre' }, { status: 400 })
        }
        //verifie si l'annonce existe
        const ad = await prisma.ad.findUnique({
            where: { id: Number(body.adId) }
        })
        if (!ad) {
            return NextResponse.json({ error: 'Annonce non trouvée' }, { status: 404 })
        }
        // Vérifie si déjà en favori (grâce à la clé composite)
        const existing = await prisma.favorite.findUnique({
            where: {
                userId_adId: {// c'est prisma qui crée cette clé
                    userId: authUser.userId,
                    adId: Number(body.adId)
                }

            }
        });

        if (existing) {
            return NextResponse.json({ error: 'Annonce déja ajouté dans vos  favoris' }, { status: 409 })
        }
        // crée un favorie
        const favorites = await prisma.favorite.create({
            data: {
                userId: authUser.userId,
                adId: Number(body.adId)
            },
            include: {
                ad: { include: { photos: true, category: true, location: true } }
            }
        })

        return NextResponse.json(favorites, { status: 201 })

    } catch (error) {
        if (error instanceof Error && error.message === "ACCES NON AUTORISE") {
            return NextResponse.json({error: "Non Autorisé"}, {status: 401})
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }

}