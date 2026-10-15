import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth';
import { isValidCloudinaryUrl } from '@/app/lib/cloudinary-url';




export async function GET(request: Request) {
    try {
        const ads = await prisma.ad.findMany({
            where: {
                deletedAt: null,
                status: 'active'
            },
            include: {
                photos: true,
                category: true,
                location: true,
                user: {
                    select: { id: true, name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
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