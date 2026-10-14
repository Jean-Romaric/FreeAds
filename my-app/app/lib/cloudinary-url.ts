// app/lib/cloudinary-url.ts
//Securité pour pour voir si c'est une url valide de Cloudinary     
export function isValidCloudinaryUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' && //(&& <=> ET,  condition en gros)
      url.hostname === 'res.cloudinary.com' &&
      url.pathname.startsWith(`/${process.env.CLOUDINARY_CLOUD_NAME}/`)
    )
  } catch {
    return false
  }
}