// app/lib/email.ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.EMAIL_FROM as string
const APP_URL = process.env.APP_URL as string

// Le nom vient de l'utilisateur : on neutralise le HTML avant de l'insérer dans l'email
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function sendWelcomeEmail(to: string, name: string | null) {
  const displayName = name ? escapeHtml(name) : 'à vous'

  const { error } = await resend.emails.send({                                                                                            //destructuring, objet retourné par resend, {"data": { "id": "f437cat..." },"error": null}
    from: FROM,
    to,
    subject: 'Bienvenue sur FreeAds',
    // replyTo: 'kouakou3.akpoue@uvci.edu.ci', // Mets ici ton vrai e-mail ou une adresse de support que tu consultes
    html: `
      <h2>Bienvenue ${displayName} !</h2>
      <p>Votre compte a bien été créé.</p>
      <p>Vous pouvez dès maintenant publier vos annonces. Chaque annonce est validée
      par notre équipe avant d'apparaître sur le site.</p>
    `
  })

  if (error) throw new Error(`Envoi email échoué : ${error.message}`)
}

export async function sendPasswordResetEmail(to: string, name: string | null, token: string) {
  const displayName = name ? escapeHtml(name) : ''
  const link = `${APP_URL}/reset-password?token=${token}`

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: 'Réinitialisation de votre mot de passe',
    html: `
      <p>Bonjour ${displayName},</p>
      <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
      <p><a href="${link}">Choisir un nouveau mot de passe</a></p>
      <p>Ce lien est valable pendant 1 heure. Si vous n'êtes pas à l'origine de cette demande,
      ignorez simplement cet email : votre mot de passe ne sera pas modifié.</p>
    `
  })

  if (error) throw new Error(`Envoi email échoué : ${error.message}`)
}