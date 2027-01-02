import { apiFetch } from '@/app/services/api'
import type { UploadSignature } from '@/app/types'

// Demande à TON backend l'autorisation d'envoyer une image
export async function getSignature(type: 'ad' | 'avatar'): Promise<UploadSignature> {
  const signature = await apiFetch<UploadSignature>('/api/upload/signature', {
    method: 'POST',
    body: JSON.stringify({ type: type }),
  })
  return signature
}

// Envoie UNE photo à Cloudinary et reçois son adresse (secure_url)
export async function uploadPhoto(file: File, signature: UploadSignature): Promise<string> {
  // 1. On prépare le formulaire d'envoi
  const formData = new FormData()
  formData.append('file', file)
  formData.append('api_key', signature.apiKey)
  formData.append('timestamp', String(signature.timestamp))
  formData.append('signature', signature.signature)
  formData.append('folder', signature.folder)
  //formData.append('allowed_formats', signature.allowedFormats)

//  console.log("formData: ", formData)

  // 2. L'adresse d'envoi de Cloudinary
  const url = 'https://api.cloudinary.com/v1_1/' + signature.cloudName + '/image/upload'

  // 3. L'envoi : un fetch simple, sans token et sans Content-Type
  const res = await fetch(url, {
    method: 'POST',
    body: formData,
  })

  const data = await res.json().catch(() => null)

  // 4. Cloudinary a refusé l'image
  if (res.ok === false) { //(!res.ok)
    console.error('Erreur Cloudinary :', data)
    throw new Error("L'envoi de la photo a échoué")
  }

  // 5. Succès : on vérifie qu'on a bien reçu une adresse
  if (data === null || typeof data.secure_url !== 'string') {
    throw new Error("Réponse inattendue de Cloudinary")
  }

  return data.secure_url
}