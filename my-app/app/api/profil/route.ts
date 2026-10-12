import { prisma } from '@/app/lib/prisma'
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/app/lib/auth'
import { error } from 'console'
import bcrypt from "bcrypt"
//Pour un user de de voir ses infos
type Context = {
    params: Promise<{
        id: string
    }>
}

export async function GET(request: Request, context: Context) {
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
    } catch (error: any) {
        if (error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
//Modifier ses infos
export async function PUT(request: Request, context: Context) {
    try {
        //ici les champs sons opptionnels car il s'agit d'une modification
        //  des informations personnel de l'utilisateur connecté 
        const authUser = getAuthUser(request)
        const body = await request.json()

        if (body.name !== undefined) {
            if (typeof body.name !== 'string' || body.name.length() < 2 || body.name.length() > 100 || body.name === null) {
                return NextResponse.json({ error: "Nom invalide" }, { status: 400 })
            }
        }
        const name = body.name.trim().replace(/\s+/g, ' ')
        if (name === '') {
            return NextResponse.json({ error: "Nom invalide" }, { status: 400 })
        }
        // l'utilisateur n'est ps obligé d'entré une photo (pas de !body.picture), on verifi seulement au cas ou il rentre une photo

        if (body.picture !== undefined && body.picture !== null) {
            if (typeof body.picture !== 'string') {         // 
                return NextResponse.json({ error: "Nom invalide" }, { status: 400 })
            }
            try {
                new URL(body.picture)
            } catch (erreur) {
                console.error(error)
                NextResponse.json({ error: "Erreur picture" }, { status: 400 })
            }
        }
        // si body.picture === null //je dois verifier aussi que body.picture est diff de "null"
        //email
        const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g
        //!body.email c'est comme si je disais que ici l'email est obli
        if (body.email !== undefined) {

            if (typeof body.picture !== 'string' || !emailRegex.test(body.email)) {
                return NextResponse.json({ error: "Email invalide" }, { status: 400 })
            }
            const existingEmail = await prisma.user.findUnique({ where: { email: body.email } })

            if (existingEmail && existingEmail.id !== authUser.userId) {
                return NextResponse.json({ error: "Email invalide" }, { status: 409 })
            }

        }
        // si body.email === null //je dois verifier aussi que body.picture est diff de "null"
        let hashedPassword: string | undefined = undefined
        if (body.password !== undefined) {
            if (typeof body.password !== 'string' || body.length < 8) {
                return NextResponse.json({ error: "Mot de passe doit contenir moins 8 caractères" }, { status: 400 })
            }
            hashedPassword = await bcrypt.hash(body.password, 10)
        }
        const user = await prisma.user.findUnique({ where: { id: authUser.userId } })
        if (!user || user.deletedAt != null) {
            return NextResponse.json({ error: "Interdit" }, { status: 403 })
        }
        const userUpdated = await prisma.user.update({
            where: { id: authUser.userId },
            data: {
                ...(body.name !== undefined && { name: body.name }),
                ...(body.picture !== undefined && { picture: body.picture }),
                ...(body.email !== undefined && { email: body.email }),
                ...(body.hashedPassword !== undefined && { password: body.hashedPassword }),
            },
            select: { id: true, name: true, email: true, role: true }
        })
        //4.Si oui modifier son ou ses infos et reourner un reponse avec ses infos modif
        return NextResponse.json(userUpdated, { status: 201 })
    } catch (error: any) {
        console.error(error)
        if (error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
//Supprimer ses infos
export async function DELETE(request: Request, context: Context) {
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
    } catch (error: any) {
        console.error(error)
        if (error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
    }
}
