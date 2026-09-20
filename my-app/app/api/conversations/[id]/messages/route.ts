import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'
import { error } from 'console'

type Context = {
    params: Promise<{
        id: string
    }>
}
//recuperrer tout tout les messages d'une conversation
export async function GET(request: Request, context: Context) {
    try {
        const { id } = await context.params
        const authUser = getAuthUser(request)

        //verifier si le user participe a cette conversation avant de retourner les message de cette conversation
        //la conversation qui appartienne a l'user connecter

        const conversation = await prisma.conversation.findUnique({
            where: { id: Number(id) }
        })
        if (!conversation) {
            return NextResponse.json({ error: "Conversation introuvable" }, { status: 404 })
        }
        //si je necrit pas la ligne dessous un hacker peu mentir que cette conversation lui appartient mais realité non
        //verifier que le user connecté participe bien a ctte conversation
        if (conversation.user1Id !== authUser.userId && conversation.user2Id) {
            return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
        }
        //recuperer les messages de cette conversation
        const messages = await prisma.message.findMany({
            where: {
                conversationId: Number(id), deletedAt: null
            },
            include: {
                sender: { select: { id: true, name: true, picture: true } }
            },
            orderBy: { createdAt: "asc" }
        })

        return NextResponse.json(messages, { status: 200 })

    } catch (error: any) {
        if (error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Errur server" }, { status: 500 })
    }
}

//Envoyer un message dans une conversation
export async function POST(request: Request, context: Context) {
    try {
        const { id } = await context.params
        const authUser = getAuthUser(request)
        const body = await request.json()//body.content

        const content = String(body?.content ?? '').replace(/\s+/g, ' ').trim() //String(...) force la valeur en texte

        if (!content) {
            return NextResponse.json({ error: "Contenu vide" }, { status: 400 })
        }

        //1recuperer la conversation avec l'id entréé ou l'utilisateur connecter intervient
        const conversation = await prisma.conversation.findUnique({
            where: { id: Number(id), }
        })
        if (!conversation) {
            return NextResponse.json({ error: "Conversation introuvable" }, { status: 404 })
        }
        //2 l'utilisateur peut ecrire un message dans une conversation ou il intervient pas, on dois empecher cela
        if (conversation.user1Id !== authUser.userId && conversation.user2Id !== authUser.userId) {
            return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
        }


        //3)crée un nouveau message
        if (!body?.content ||  !body.content.trim()) {
            return NextResponse.json({ error: "Contenu vide" }, { status: 400 })
        }
        const newMessage = await prisma.message.create({
            data: {
                conversationId: Number(id),
                senderId: authUser.userId,
                content: body.content.trim().replace(/\s+/g, ' '),
            },
            include: {
                sender: { select: { id: true, name: true, picture: true } },
            }
        })
        return NextResponse.json(newMessage, { status: 201 })
    } catch (error: any) {
        if (error.messages === 'ACCES NON AUTORISE')
            console.error(error)
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }

}