    import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'
import { error } from 'console'
import { notDelete } from '@/app/lib/sof-delete'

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
        if (conversation.user1Id !== authUser.userId && conversation.user2Id !== authUser.userId) {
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

    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Errur server" }, { status: 500 })
    }
}
//Modification de messages

//Envoyer un message dans une conversation
// export async function POST(request: Request, context: Context) {
//     try {
//         const { id } = await context.params
//         const authUser = getAuthUser(request)
//         const body = await request.json()//body.content

//         const content = String(body?.content ?? '').replace(/\s+/g, ' ').trim() //String(...) force la valeur en texte

//         if (!content) {
//             return NextResponse.json({ error: "Contenu vide" }, { status: 400 })
//         }

//         //1recuperer la conversation avec l'id entréé ou l'utilisateur connecter intervient
//         const conversation = await prisma.conversation.findUnique({
//             where: { id: Number(id), }
//         })
//         if (!conversation) {
//             return NextResponse.json({ error: "Conversation introuvable" }, { status: 404 })
//         }
//         //2 l'utilisateur peut ecrire un message dans une conversation ou il intervient pas, on dois empecher cela
//         if (conversation.user1Id !== authUser.userId && conversation.user2Id !== authUser.userId) {
//             return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
//         }

//         //3)crée un nouveau message
//         if (!body?.content || !body.content.trim()) {
//             return NextResponse.json({ error: "Contenu vide" }, { status: 400 })
//         }
//         const newMessage = await prisma.message.create({
//             data: {
//                 conversationId: Number(id),
//                 senderId: authUser.userId,
//                 content: body.content.trim().replace(/\s+/g, ' '),
//             },
//             include: {
//                 sender: { select: { id: true, name: true, picture: true } },
//             }
//         })
//         return NextResponse.json(newMessage, { status: 201 })
//     } catch (error: any) {
//         if (error.messages === 'ACCES NON AUTORISE')
//             console.error(error)
//         return NextResponse.json({ error: "Erreur server" }, { status: 500 })
//     }

// }

export async function POST(request: Request, context: Context) {
  try {
    const authUser = getAuthUser(request)
    const { id } = await context.params
    const body = await request.json()

    if (!body.content || typeof body.content !== 'string' || body.content.trim() === '') {
      return NextResponse.json({ error: 'Le contenu du message est requis' }, { status: 400 })
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: Number(id) }
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation introuvable' }, { status: 404 })
    }

    if (conversation.user1Id !== authUser.userId && conversation.user2Id !== authUser.userId) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    // Détermine si le DESTINATAIRE (pas l'expéditeur) avait masqué la conversation
    const isSenderUser1 = conversation.user1Id === authUser.userId
    const recipientHadHidden = isSenderUser1
      ? conversation.deletedByUser2 !== null
      : conversation.deletedByUser1 !== null

    // Crée le message
    const message = await prisma.message.create({
      data: {
        conversationId: Number(id),
        senderId: authUser.userId,
        content: body.content.trim().replace(/\s+/g, ' ')
      },
      include: {
        sender: { select: { id: true, name: true, picture: true } }
      }
    })

    // Si le destinataire avait masqué la conversation, on la lui fait réapparaître
    if (recipientHadHidden) {
      await prisma.conversation.update({
        where: { id: Number(id) },
        data: isSenderUser1
          ? { deletedByUser2: null }   // c'est user2 qui avait masqué, on lève le masquage
          : { deletedByUser1: null }   // c'est user1 qui avait masqué, on lève le masquage
      })
    }

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}