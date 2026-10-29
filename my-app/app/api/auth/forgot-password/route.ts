// app/api/auth/forgot-password/route.ts
import { prisma } from '@/app/lib/prisma'
import { sendPasswordResetEmail } from '@/app/lib/email'
import { NextResponse } from 'next/server'
import crypto from 'crypto'

const GENERIC_RESPONSE = {
  message: "Si un compte existe avec cet email, un lien de réinitialisation vient d'être envoyé."
}

export async function POST(request: Request) {
  try {
    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'JSON invalide' }, { status: 400 })
    }

    if (!body.email || typeof body.email !== 'string') {
      return NextResponse.json({ error: 'Email requis' }, { status: 400 })
    }

    const email = body.email.trim()

    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' }, deletedAt: null }
    })

    if (user) {
      // Anti-spam : pas de nouvel envoi si un lien a été créé il y a moins d'une minute
      const recent = await prisma.passwordResetToken.findFirst({
        where: { userId: user.id, createdAt: { gt: new Date(Date.now() - 60 * 1000) } }
      })

      if (!recent) {//si recent n'existe pas 
        const token = crypto.randomBytes(32).toString('hex')
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 heure

        // On supprime les anciens liens : un seul lien valide à la fois
        await prisma.$transaction([//requet simultanée
          prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
          prisma.passwordResetToken.create({
            data: { userId: user.id, tokenHash: tokenHash, expiresAt: expiresAt }
          })
        ])
        console.log(token);

        try {
          await sendPasswordResetEmail(user.email, user.name, token)
        } catch (error) {
          console.error(error)
        }
      }
      
    }

    

    // Même réponse que le compte existe ou non
    return NextResponse.json(GENERIC_RESPONSE)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}