import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth';
import { isValidCloudinaryUrl } from '@/app/lib/cloudinary-url';


const MAX_INT = 2147483647
const MIN_PHOTOS = 1
const MAX_PHOTOS = 4
type Condition = 'nouveau' | 'bon_etat' | 'use'
const CONDITIONS: Condition[] = ['nouveau', 'bon_etat', 'use']//Ici, tu écris d’abord le type à la main, puis tu dis que la liste ne peut contenir que des valeurs de ce type.
const VALID_CONDITIONS = ['nouveau', 'bon_etat', 'use'] 

// Lit un paramètre entier : absent → undefined, présent mais invalide → erreur
function readInt(params: URLSearchParams, name: string): number | undefined {
    const raw = params.get(name)
    //raw = 
    if (raw === null || raw === '') return undefined
    if (!/^\d+$/.test(raw) || Number(raw) > MAX_INT) {
        throw new Error(`INVALID_${name}`)
    }
    return Number(raw)
}   //https://localhost:3000/api/ads?q=iphone  &categoryId=3  &locationId=1&  minPrice=50&  maxPrice=300&  condition=bon_etat&  cursor=150& limit=10


export async function GET(request: Request) {
    try {
        const params = new URL(request.url).searchParams//  request.url= https://localhost:3000/api/ads?q=iphone&categoryId=3&maxPrice=400&limit=10          
        //params = { q: 'iphone', categoryId: '3' }
        const q = params.get('q')?.trim() || undefined

        if (q !== undefined && q.length > 100) {
            return NextResponse.json({ error: 'Recherche trop longue (100 caractères maximum)' }, { status: 400 })
        }
        const categoryId = readInt(params, 'categoryId')//readInt({ q: 'iphone', categoryId: '3' }, 'categoryId') 
        //dans readInt //params = { q: 'iphone', categoryId: '3' }.get(categoryId)
        //readInt retourn 3
        const locationId = readInt(params, 'locationId')
        const minPrice = readInt(params, 'minPrice')
        const maxPrice = readInt(params, 'maxPrice')
        const cursor = readInt(params, 'cursor')//cursor = referencement ds la pagination
        const limit = Math.min(Math.max(readInt(params, 'limit') ?? 5, 1), 30)//?? <=> [Noulish coalescing]
        //si limit est undefined, limit prend 20(limit = 20), limit par defaut c'est 20
        if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
            return NextResponse.json({ error: 'minPrice ne peut pas dépasser maxPrice' }, { status: 400 })
        }


        const conditionParam = params.get('condition') || undefined
        if (conditionParam !== undefined && !CONDITIONS.includes(conditionParam as Condition)) {
            return NextResponse.json({ error: 'Condition invalide' }, { status: 400 })
        }
        const condition = conditionParam as Condition | undefined

        const ads = await prisma.ad.findMany({
            where: {
                deletedAt: null,
                status: 'active',
                ...(q !== undefined && { title: { contains: q, mode: 'insensitive' } }),//insensitive <=> insensive a la casse
                ...(categoryId !== undefined && { categoryId }),
                ...(locationId !== undefined && { locationId }),
                ...(condition !== undefined && { condition }),
                ...((minPrice !== undefined || maxPrice !== undefined) && {
                    price: {
                        ...(minPrice !== undefined && { gte: minPrice }),
                        ...(maxPrice !== undefined && { lte: maxPrice })
                    }
                })
            },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: limit + 1, // une de plus pour savoir s'il reste des annonces à charger(si posgretSql ne trouve moin de 21 annonces il done se qu'il a)
            ...(cursor !== undefined && { cursor: { id: cursor }, skip: 1 }), //Ce bloc ne s'active que si l'utilisateur demande la page suivante
            include: {                                                              //https://localhost:3000/api/ads?cursor=19
                photos: { orderBy: { id: 'asc' }, take: 1 }, // seule la photo de couverture  
                category: { select: { id: true, name: true } },
                location: { select: { id: true, ville: true } },
                user: { select: { id: true, name: true, picture: true } }
            }
        })

        const hasMore = ads.length > limit // 5 > 25 => faux
        const items = hasMore ? ads.slice(0, limit) : ads  //recuperer une portion d'un tb ".slice(debut, fin)"
        const nextCursor = hasMore ? items[items.length - 1].id : null

        return NextResponse.json({ ads: items, nextCursor, hasMore })

        // const ads = await prisma.ad.findMany({
        //     where: {
        //         deletedAt: null,
        //         status: 'active'
        //     },
        //     include: {
        //         photos: true,
        //         category: true,
        //         location: true,
        //         user: {
        //             select: { id: true, name: true, email: true }
        //         }
        //     },
        //     orderBy: { createdAt: 'desc' }
        // });
        //return NextResponse.json(ads);
    } catch (error) {
        if (error instanceof Error && error.message.startsWith('INVALID_')) {
            return NextResponse.json(
                { error: 'Un paramètre numérique est invalide' },
                { status: 400 }
            )
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}

// Un identifiant valide est un nombre entier compris entre 1 et MAX_INT
function isValidId(value: unknown): boolean {
  if (typeof value !== 'number') {
    return false
  }
  if (!Number.isInteger(value)) {
    return false
  }
  if (value < 1 || value > MAX_INT) {
    return false
  }
  return true
}

export async function POST(request: Request) {
  try {
    // 1. Qui fait la requête ?
    const authUser = getAuthUser(request)

    // 2. Lire le corps de la requête
    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Corps de requête vide ou JSON invalide' }, { status: 400 })
    }
    if (body === null || typeof body !== 'object') {
      return NextResponse.json({ error: 'Corps de requête invalide' }, { status: 400 })
    }

    // 3. Titre
    if (typeof body.title !== 'string') {
      return NextResponse.json({ error: 'Le titre doit être une chaîne de caractères' }, { status: 400 })
    }
    const title = body.title.trim().replace(/\s+/g, ' ')
    if (title === '') {
      return NextResponse.json({ error: 'Le titre est requis' }, { status: 400 })
    }
    if (title.length > 255) {
      return NextResponse.json({ error: 'Le titre ne peut pas dépasser 255 caractères' }, { status: 400 })
    }
    if (!/^\p{L}(?:[\p{L}\p{N}]|[ '’\u002D])*$/u.test(title)) {
      return NextResponse.json(
        { error: 'Le titre doit commencer par une lettre et contenir uniquement des lettres, chiffres, espaces, apostrophes ou tirets' },
        { status: 400 }
      )
    }

    // 4. Description (obligatoire) : on garde les retours à la ligne
    if (typeof body.description !== 'string') {
      return NextResponse.json({ error: 'La description est requise' }, { status: 400 })
    }
    const description = body.description.trim()
    if (description === '') {
      return NextResponse.json({ error: 'La description est requise' }, { status: 400 })
    }
    if (description.length > 2000) {
      return NextResponse.json({ error: 'La description ne peut pas dépasser 2000 caractères' }, { status: 400 })
    }

    // 5. Prix (facultatif)
    if (body.price !== undefined) {
      if (!Number.isInteger(body.price)) {
        return NextResponse.json({ error: 'Le prix doit être un nombre entier' }, { status: 400 })
      }
      if (body.price < 0 || body.price > MAX_INT) {
        return NextResponse.json({ error: 'Le prix doit être compris entre 0 et 2147483647' }, { status: 400 })
      }
    }

    // 6. Catégorie et ville
    if (!isValidId(body.categoryId)) {
      return NextResponse.json({ error: 'Catégorie invalide' }, { status: 400 })
    }
    if (!isValidId(body.locationId)) {
      return NextResponse.json({ error: 'Ville invalide' }, { status: 400 })
    }

    // 7. État de l'article (facultatif)
    if (body.condition !== undefined) {
      if (!VALID_CONDITIONS.includes(body.condition)) {
        return NextResponse.json({ error: 'Condition invalide : nouveau, bon_etat ou use' }, { status: 400 })
      }
    }

    // 8. Photos : un tableau de 1 à 4 URLs Cloudinary
    if (!Array.isArray(body.photos)) {
      return NextResponse.json(
        { error: 'Les photos doivent être envoyées dans un tableau (1 à 4 photos)' },
        { status: 400 }
      )
    }
    if (body.photos.length < MIN_PHOTOS) {
      return NextResponse.json({ error: 'Au moins une photo est requise' }, { status: 400 })
    }
    if (body.photos.length > MAX_PHOTOS) {
      return NextResponse.json({ error: 'Le nombre maximum de photos est 4' }, { status: 400 })
    }

    const photosToCreate: { url: string }[] = []
    for (let i = 0; i < body.photos.length; i++) {
      const url = body.photos[i]
      if (typeof url !== 'string' || url.length > 500 || !isValidCloudinaryUrl(url)) {
        return NextResponse.json({ error: 'Une ou plusieurs photos sont invalides' }, { status: 400 })
      }
      photosToCreate.push({ url: url })
    }

    // 9. Les éléments liés existent-ils, et ne sont-ils pas supprimés ?
    const user = await prisma.user.findUnique({ where: { id: authUser.userId } })
    if (user === null || user.deletedAt !== null) {
      return NextResponse.json({ error: 'Compte introuvable ou supprimé' }, { status: 403 })
    }

    const category = await prisma.category.findUnique({ where: { id: body.categoryId } })
    if (category === null || category.deletedAt !== null) {
      return NextResponse.json({ error: 'Catégorie introuvable' }, { status: 404 })
    }

    const location = await prisma.location.findUnique({ where: { id: body.locationId } })
    if (location === null || location.deletedAt !== null) {
      return NextResponse.json({ error: 'Ville introuvable' }, { status: 404 })
    }

    // 10. Création : le statut est toujours "en_attente" (valeur par défaut de la base)
    const ad = await prisma.ad.create({
      data: {
        title: title,
        price: body.price,
        description: description,
        condition: body.condition,
        userId: authUser.userId,
        categoryId: body.categoryId,
        locationId: body.locationId,
        photos: { create: photosToCreate }
      },
      include: { photos: true, category: true, location: true }
    })

    return NextResponse.json(ad, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}