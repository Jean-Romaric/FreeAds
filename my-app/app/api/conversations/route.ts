import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'
import { notDelete } from '@/app/lib/sof-delete'
import { Content } from 'next/font/google'
// import { Context } from 'vm'


// GET /api/conversations → mes conversations (où je suis user1 OU user2)
export async function GET(request: Request) {
    try {
        const authUser = getAuthUser(request)
        //regarder les lignes ou je suis user1 ou user2 ds la table conversation
        const conversation = await prisma.conversation.findMany({
            where: {
                OR: [
                    { user1Id: authUser.userId, deletedByUser1: null },
                    { user2Id: authUser.userId, deletedByUser2: null }
                ]
            }, 
            include: {
                ad: { select: { id: true, title: true, price: true } },
                user1: { select: { id: true, name: true, picture: true } },
                user2: { select: { id: true, name: true, picture: true } },
                // messages: { select: { content: true}}

            },
            orderBy: { updatedAt: 'desc' }
        })
        return NextResponse.json(conversation, { status: 200 })

    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: 'Non Autorisé' }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur Server" }, { status: 500 })
    }
}
// POST /api/conversations → démarrer une conversation à propos d'une annonce
export async function POST(request: Request) {
    try {
        const authUser = getAuthUser(request)
    //
        let body: { adId?: string | number } | null = null
        try {
            body = await request.json()
        } catch {
            return NextResponse.json({ error: "Corps de requête vide ou JSON invalide" }, { status: 400 })
        }
    //
        if (!body || !body.adId || isNaN(Number(body.adId))) {
            return NextResponse.json({ error: "un adId valide requis" }, { status: 400 })
        }

        const ad = await prisma.ad.findUnique({
            where: {
                id: Number(body.adId)
            }
        })
        if (!ad) {
            return NextResponse.json({ error: "Annonce introuvable" }, { status: 404 })
        }
        // La conversation se fait toujours avec le PROPRIÉTAIRE de l'annonce
        const adOwner = ad.userId
        //regle metier: on ne peut pas se contacter soi mm
        if (adOwner === authUser.userId) {
            return NextResponse.json({ error: "Vous ne pouvez pas demarer une conversation avec vous meme" }, { status: 400 })
        }
        //verifier si la conversation existe deja dans un sens ou l'autre
        const existing = await prisma.conversation.findFirst({
            where: {
                adId: Number(body.adId),
                OR: [
                    { user1Id: authUser.userId, user2Id: adOwner },
                    { user1Id: adOwner, user2Id: authUser.userId }//pa obligatoire cette ligne mais important pr la securité late
                ]
            }
        })
        if (existing) {
            return NextResponse.json(existing)//retourne la conversation existante plutôt que d'en crée une nvlle
        }
        //creation d'une conversation
        const conversation = await prisma.conversation.create({
            data: {
                adId: Number(body.adId),
                user1Id: authUser.userId,
                user2Id: adOwner
            },
            include: {
                ad: { select: { id: true, title: true, photos: true, price: true } },
                user1: { select: { id: true, name: true, } },
                user2: { select: { id: true, name: true, } }
            }
        })
        return NextResponse.json(conversation, { status: 201 })

    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
//Supprimer une conversation et ajout de sofDelete faux c'est pas ici
//**Si je suprime une coversation sans fais exprès, je veux pourvoir la récrée...
