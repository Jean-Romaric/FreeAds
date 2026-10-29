// app/api/auth/reset-password/route.ts
import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import crypto from 'crypto'

export async function POST(request: Request) {
  try {
    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'JSON invalide' }, { status: 400 })
    }

    if (typeof body.token !== 'string' || body.token === '' || body.token.length > 200) {
      return NextResponse.json({ error: 'Lien invalide ou expiré' }, { status: 400 })
    }
    if (typeof body.password !== 'string' || body.password.length < 8) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 8 caractères' },
        { status: 400 }
      )
    }
    //pour renitialisé le mot de passe  on clic sur le lien envoyer par mail
    //et en suite sur la page rediriger le user entre son new pssword

    
    const tokenHash = crypto.createHash('sha256').update(body.token).digest('hex')
    // hashage du token

    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { deletedAt: true } } }
    })

    if (!record || record.expiresAt < new Date() || record.user.deletedAt !== null) {
      return NextResponse.json({ error: 'Lien invalide ou expiré' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(body.password, 10)

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { password: hashedPassword }
      }),
      // Le lien est à usage unique : on supprime tous les liens de cet utilisateur
      prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } })
    ])

    return NextResponse.json({ message: 'Mot de passe modifié. Vous pouvez vous connecter.' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}