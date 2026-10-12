import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";


export async function POST(request: Request) {
    try {
        const body = await request.json()
        if (!body.email || typeof body.email !== "string") { //email:""
            return NextResponse.json({ error: "Email requis" }, { status: 400 })
        }
        if(!body.name || typeof body.name !== "string"){
            return NextResponse.json({error: "Votre nom n'est requis"}, {status:400})
        }
        const name = body.name.trim().replace(/\s+/g, ' ')
        const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g; 
        if (!emailRegex.test(body.email)) {                                       //test(....)renvoie faux quant email forma non respecter, vrai quand l'email est respecter
            return NextResponse.json({ error: "Votre email n'est pas valide" }, { status: 400 })
        }
        if (!body.password  || body.password.length < 8) {
            return NextResponse.json(
                { error: "Votre mot de passe dois contenir au moins 8 caractères" },
                { status: 400 }
            )
        }
        const existingEmail = await prisma.user.findUnique({
            where : {email : body.email }
        })
        if(existingEmail){
            return NextResponse.json({error: "Vous avez deja un compte"}, {status: 400})
        }
        const hashedPassword = await bcrypt.hash(body.password,10)

        if(body.picture !== undefined && body.picture !== null){
            if(typeof body.picture !== "string"){
                return NextResponse.json({error: "La photo de profil doit etre une URL"},{status: 400})
            }
            try{
                new URL(body.picture)
            }catch(error){
                return NextResponse.json({error: "Url de photo de profil invalide"}, {status:400})
            }
        }

        //Le code continue ICI si tout s'est bien passé CAS dePicture
        const user = await prisma.user.create({
            data:{
                picture: body.picture,
                name: name,
                email: body.email,
                password: hashedPassword
            },
            select:{
                id:true,
                picture: true,
                name: true,
                email: true,
                role: true, //role par defaut dans bd c'est user
                createdAt: true
            }
        })
        return NextResponse.json(user, {status: 201})
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}