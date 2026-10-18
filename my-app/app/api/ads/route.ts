import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth';
import { isValidCloudinaryUrl } from '@/app/lib/cloudinary-url';


const MAX_INT = 2147483647
type Condition = 'nouveau' | 'bon_etat' | 'use'
const CONDITIONS: Condition[] = ['nouveau', 'bon_etat', 'use']//Ici, tu écris d’abord le type à la main, puis tu dis que la liste ne peut contenir que des valeurs de ce type.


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
        const limit = Math.min(Math.max(readInt(params, 'limit') ?? 20, 1), 30)//?? <=> [Noulish coalescing]
                                                                                //si limit est undefined, limit prend 20(limit = 20), limit par defaut c'est 20
        if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
            return NextResponse.json({ error: 'minPrice ne peut pas dépasser maxPrice' }, { status: 400 })
        }

        const conditionParam = params.get('condition') || undefined
        if (conditionParam !== undefined && !CONDITIONS.includes(conditionParam as Condition)) {
            return NextResponse.json({ error: 'Condition invalide' }, { status: 400 })
        }
        const condition = conditionParam as Condition | undefined

        const ads = await prisma.ad.findMany({//tout se que se trouve ici s'excute dans la bd
            where: {
                deletedAt: null,
                status: 'active', // seules les annonces validées sont publiques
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
        return NextResponse.json(ads);
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}



export async function POST(request: Request) {
    try {
        const MAX_INT = 2147483647
        const body = await request.json()
        const authUser = getAuthUser(request)
        //console.log(authUser.userId);

        // if (!authUser) {Cette ligne sert a rien
        //     return NextResponse.json({ error: "interdit" }, { status: 403 })
        // }

        if (typeof body.title !== 'string') {
            return NextResponse.json({ error: 'Le titre doit être une chaîne de caractères' }, { status: 400 })
        }
        const title = body.title.trim().replace(/\s+/g, ' ')
        if (title === '') {
            return NextResponse.json({ error: 'Le titre est requis' }, { status: 400 })
        }
        if (!/^\p{L}(?:[\p{L}\p{N}]|[ '\u002D])*$/u.test(title)) {
            return NextResponse.json({ error: 'Le titre doit commencer par une lettre et contenir uniquement des lettres, chiffres, espaces, apostrophes ou tirets' }, { status: 400 })
        }

        if (!authUser.userId || !body.categoryId || !body.locationId) {
            return NextResponse.json({ error: "Il manque surement l'id d'un champs" }, { status: 400 })//message: un champ manquant
        }

        if (body.price !== undefined) {
            if (typeof body.price !== 'number' || isNaN(body.price)) {
                return NextResponse.json({ error: 'Le prix doit être un nombre valide' }, { status: 400 })
            }
            if (body.price < 0) {
                return NextResponse.json({ error: 'Le prix ne peut pas être négatif' }, { status: 400 })
            }
            if (body.price > MAX_INT) {
                return NextResponse.json({ error: 'Le prix dépasse la valeur maximale autorisée' }, { status: 400 })
            }
        }
        if (body.photos !== undefined && !Array.isArray(body.photos)) {
            return NextResponse.json({ error: 'Les photos doivent être envoyées dans un tableau' }, { status: 400 })
        }
        if (Array.isArray(body.photos) && body.photos.length > 3) {
            return NextResponse.json({ error: 'Le nombre maximum de photos est 3' }, { status: 400 })
        }
        if (Array.isArray(body.photos) && body.photos.length === 0) {
            return NextResponse.json({ error: 'Au moins une photo requise' }, { status: 400 })
        }

        // ads (photos)
        if (Array.isArray(body.photos)) {// Array.isArray() permet de vérifier si une valeur est un tableau (Array) 
            const allValid = body.photos.every(
                (url: unknown) => typeof url === 'string' && isValidCloudinaryUrl(url)
            )
            if (!allValid) {
                return NextResponse.json({ error: 'Une ou plusieurs photos sont invalides' }, { status: 400 })
            }
        }
        // try {
        //     for (const photo of body.photos) {
        //         new URL(photo)
        //     }
        // } catch (error) {
        //     console.error(error)
        //     return NextResponse.json({ error: "L'URL requis ou invalide" }, { status: 500 })
        // }
        const description = body.description ? body.description.trim().replace(/\s+/g, ' ') : undefined
        const [user, category, location] = await Promise.all([ // Vérifie que les entités liées existent bien avant de créer l'annonce
            prisma.user.findUnique({ where: { id: Number(authUser.userId) } }),//ici
            prisma.category.findUnique({ where: { id: Number(body.categoryId) } }),
            prisma.location.findUnique({ where: { id: Number(body.locationId) } })
        ]);//const user = prisma.user.findUnique({ where: { id: Number(body.userId) } })
        if (!user) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })
        if (!category) return NextResponse.json({ error: 'Catégorie introuvable' }, { status: 404 })
        if (!location) return NextResponse.json({ error: 'Localisation introuvable' }, { status: 404 })

        const validConditions = ['nouveau', 'bon_etat', 'use']
        if (body.condition !== undefined && !validConditions.includes(body.condition)) {
            return NextResponse.json({ error: 'Condition invalide soit: nouveau, bon_etat, usé' }, { status: 400 })
        }
        const ad = await prisma.ad.create({
            data: {
                title,
                price: body.price,      // JE dois aussi bloquer pour dire uniquement des nombres réel pas string
                description,
                condition: body.condition,
                photos: {
                    create: body.photos?.map((url: string) => ({ url: url })) ?? []
                },
                userId: Number(authUser.userId),
                categoryId: Number(body.categoryId),  // si categorie  n'exite pas aussi "Erreur"
                locationId: Number(body.locationId)
            },
            include: { photos: true, category: true, location: true }
        })
        return NextResponse.json(ad, { status: 201 });
    } catch (error: any) {
        if (error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}