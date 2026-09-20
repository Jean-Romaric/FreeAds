import {prisma} from '@/app/lib/prisma'
import  bcrypt  from 'bcrypt'
import { error } from 'console'
import { NextResponse } from 'next/server'
import Jwt  from 'jsonwebtoken'



export async function POST(request: Response){
    try{
     const body = await request.json()
     if(!body.email || typeof body.email !== "string"){
        return NextResponse.json({error: "Email requis "},{status: 400})
     }
     if(!body.password || typeof body.password !== "string"){
        return NextResponse.json({error: "Mot de passe requis"}, {status: 400})
     }
     const user = await prisma.user.findUnique({ //prisma renvoie null(faux) ou un objet complet(vrai)
        where : {email : body.email}
     })
     if(!user || !user.password){  
        return NextResponse.json({error:"Email ou mot de passe incorrect"})
     }
     const passwordMatches = await bcrypt.compare(body.password, user.password)
     if(!passwordMatches){
        return NextResponse.json({error: "Mot de passe incorrect"}, {status: 400})
     }  
     const token = Jwt.sign(
        {userId: user.id, role: user.role},
        process.env.JWT_SECRET as string,
        {expiresIn: '7d'}
     )
     return NextResponse.json({
        token,
        user:{
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role 
        }
     })

    }catch(error){
        console.error(error)
        return NextResponse.json({error: "Erreur serveur"}, {status: 500} )
    }
}