import { prisma } from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

type Context = {
  params: Promise<{ 
    id: string; 
    messageId: string }>
}

export async function DELETE(request: Request, context: Context) {
  try {
    const authUser = getAuthUser(request)
    const { id, messageId } = await context.params

    // 1. Vérifie que la conversation existe et que l'utilisateur en fait partie
    const conversation = await prisma.conversation.findUnique({
      where: { id: Number(id) }
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation introuvable' }, { status: 404 })
    }

    if (conversation.user1Id !== authUser.userId && conversation.user2Id !== authUser.userId) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    // 2. Vérifie que le message existe bien dans cette conversation
    const message = await prisma.message.findUnique({
      where: { id: Number(messageId) }
    })

    if (!message || message.conversationId !== Number(id) || message.deletedAt !== null) {
      return NextResponse.json({ error: 'Message introuvable' }, { status: 404 })
    }

    // 3.  Nouvelle vérification : seul l'EXPÉDITEUR peut supprimer SON message
    if (message.senderId !== authUser.userId) {
      return NextResponse.json(
        { error: 'Vous ne pouvez supprimer que vos propres messages' },
        { status: 403 }
      )
    }

    await prisma.message.update({
      where: { id: Number(messageId) },
      data: { deletedAt: new Date() }
    })

    return NextResponse.json({ message: 'Message supprimé' })
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}