import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

type Context = {
    params: Promise<{
        id: string
    }>
}

//Afficher une conversation et ces messagges
export async function GET(request: Request, context: Context) {
    try {
        const authUser = getAuthUser(request)
        const { id } = await context.params

        if (isNaN(Number(id))) {
            return NextResponse.json({ error: 'Id invalide' }, { status: 400 })
        }

        const conversation = await prisma.conversation.findUnique({
            where: { id: Number(id) },
            include: {
                ad: { select: { id: true, title: true, price: true, photos: true } },
                user1: { select: { id: true, name: true, picture: true } },
                user2: { select: { id: true, name: true, picture: true } }
            }
        })

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation introuvable' }, { status: 404 })
        }

        // Vérifie que l'utilisateur fait bien partie de cette conversation
        if (conversation.user1Id !== authUser.userId && conversation.user2Id !== authUser.userId) {
            return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
        }

        // Vérifie que l'utilisateur ne l'a pas masquée de son côté
        // 1. On crée une variable pour savoir si la conversation est masquée pour l'utilisateur
        let hiddenForMe = false

        // 2. Si l'utilisateur connecté est le "User 1"
        if (conversation.user1Id === authUser.userId) {
            // Est-ce que le champ deletedByUser1 contient une date ? (donc n'est PAS null)
            if (conversation.deletedByUser1 !== null) {
                hiddenForMe = true
            }
        }
        // 3. Sinon, l'utilisateur connecté est le "User 2"
        else {
            // Est-ce que le champ deletedByUser2 contient une date ?
            if (conversation.deletedByUser2 !== null) {
                hiddenForMe = true
            }
        }

        // 4. Si la conversation a été supprimée par l'utilisateur connecté
        if (hiddenForMe) {
            return NextResponse.json({ error: 'Conversation introuvable' }, { status: 404 })
        }

        return NextResponse.json(conversation)
    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}




// DELETE /api/conversations/:id → soft-delete the conversation for the current user
//Supprimer une convesation
export async function DELETE(request: Request, context: Context) {
    try {
        const authUser = getAuthUser(request)
        const { id } = await context.params

        const conversation = await prisma.conversation.findUnique({ where: { id: Number(id) } })
        if (!conversation) {
            return NextResponse.json({ error: 'Conversation introuvable' }, { status: 404 })
        }

        if (conversation.user1Id !== authUser.userId && conversation.user2Id !== authUser.userId) {
            return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
        }

        // Détermine QUEL champ mettre à jour selon qui fait la requête
        const updateData = conversation.user1Id === authUser.userId
            ? { deletedByUser1: new Date() }
            : { deletedByUser2: new Date() }

        await prisma.conversation.update({
            where: { id: Number(id) },
            data: updateData
        })

        return NextResponse.json({ message: 'Conversation supprimée de votre côté' })
    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
        }
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}