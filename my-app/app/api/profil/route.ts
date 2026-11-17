import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth'
import bcrypt from "bcrypt"
import { isValidCloudinaryUrl } from '@/app/lib/cloudinary-url'
//Pour un user de de voir ses infos
export async function GET(request: Request) {
    try {
        //1 voir user connecter
        const authUser = getAuthUser(request)
        //2 recuperer son id dans l'url de requet
        // const { id } = await context.paramas
        const user = await prisma.user.findUnique({
            where: { id: authUser.userId, deletedAt: null },
            select: { picture: true, name: true, email: true, }
        })
        if (!user) { //3voir si existe en base
            return Response.json({ error: "Erreur" }, { status: 404 })
        }
        return NextResponse.json(user, { status: 200 })
        //4recuperer ses infos en base aec son id
    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
//Modifier ses infos

export async function PUT(request: Request) {
    try {
        const authUser = getAuthUser(request)
        const body = await request.json()

        // name (optionnel)
        let name: string | undefined = undefined
        if (body.name !== undefined) {
            if (typeof body.name !== 'string') {
                return NextResponse.json({ error: "Nom invalide" }, { status: 400 })
            }
            const normalizedName = body.name.trim().replace(/\s+/g, ' ')
            if (normalizedName.length < 2 || normalizedName.length > 100) {
                return NextResponse.json({ error: "Le nom doit contenir entre 2 et 100 caractères" }, { status: 400 })
            }
            name = normalizedName
        }

        // picture (optionnelle, null = supprimer la photo)
        if (body.picture !== undefined && body.picture !== null) {
            if (typeof body.picture !== 'string' || !isValidCloudinaryUrl(body.picture)) {
                return NextResponse.json({ error: "Photo de profil invalide" }, { status: 400 })
            }
        }

        // email (optionnel)
        if (body.email !== undefined) {
            const emailRegex = /^[\w.-]+@([\w-]+\.)+[\w-]{2,4}$/
            if (typeof body.email !== 'string' || !emailRegex.test(body.email)) {
                return NextResponse.json({ error: "Email invalide" }, { status: 400 })
            }
            const existingEmail = await prisma.user.findUnique({ where: { email: body.email } })
            if (existingEmail && existingEmail.id !== authUser.userId) {
                return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 409 })
            }
        }

        // password (optionnel)
        let hashedPassword: string | undefined      
        if (body.password !== undefined) {
            if (typeof body.password !== 'string' || body.password.length < 8) {
                return NextResponse.json({ error: "Le mot de passe doit contenir au moins 8 caractères" }, { status: 400 })
            }
            hashedPassword = await bcrypt.hash(body.password, 10)
        }

        const user = await prisma.user.findUnique({ where: { id: authUser.userId } })
        if (!user || user.deletedAt !== null) {
            return NextResponse.json({ error: "Interdit" }, { status: 403 })
        }

        const userUpdated = await prisma.user.update({
            where: { id: authUser.userId },
            data: {
                ...(name !== undefined && { name }),
                ...(body.picture !== undefined && { picture: body.picture }),
                ...(body.email !== undefined && { email: body.email }),
                ...(hashedPassword !== undefined && { password: hashedPassword })
            },
            select: { id: true, name: true, email: true, picture: true, phone: true, role: true }
        })

        return NextResponse.json(userUpdated, { status: 200 })
    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {//ici
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
//Supprimer ses infos
export async function DELETE(request: Request) {
    try {
        //1 verifier que user est authentifié
        const authUser = getAuthUser(request)
        //2 verifier qu'il existe en base
        const user = await prisma.user.findUnique({
            where: { id: authUser.userId }
        })
        if (!user || user.deletedAt !== null) {
            return NextResponse.json({ error: "Erreur" }, { status: 404 })
        }
        //3 le supprimeeer et envoyer une reponse
        await prisma.user.update({
            where: { id: authUser.userId },
            data: { deletedAt: new Date() }
        })
        return NextResponse.json("Profil supprimé avec succès")
    } catch (error) {
        console.error(error)
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
