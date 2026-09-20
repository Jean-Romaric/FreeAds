import {prisma} from '@/app/lib/prisma'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'
import { error } from 'console'


type Context = {
   params:Promise<{
    adId: string
   }>
}



// DELETE /api/favorites/5 → retirer l'annonce 5 de mes favoris
export async function DELETE(request: Request, context: Context){
    try{
        // const body = await request.json();
        const {adId} = await context.params;    

        // 1)veriifer si l'adId est valide
        if(isNaN(Number(adId))){
            return NextResponse.json({error: "adID invalide"}, {status:400})
        }
        //2)verifier si l'utilisateur est connecté
        const authUser = getAuthUser(request)


        //3)avant de retirer  verifie si l'annonce existe deja dansla tb favoris 
        //3)et que l'utilisateur a deja mis en favorie (utilisation de la clé composite)
        const existing = prisma.favorite.findUnique({
            where : {
                 userId_adId: {
                    userId: authUser.userId,
                    adId: Number(adId)
                 }

            }
        })

        if(!existing){
            return NextResponse.json({error: "Ce favori n\'existe pas"}, {status: 404})
        }
        //4)Supprimer l'annonce
        await prisma.favorite.delete({
            where: {
                userId_adId:{
                    userId: authUser.userId,
                    adId: Number(adId)  
                }
            }
        })
        return NextResponse.json({error: "Annonce retiré des favories"})

    }catch(error: any){
        if(error.message === 'ACCES NON AUTORISE'){
            return NextResponse.json({error: "Non autorisé"}, {status: 401})
        }
        console.error(error)
        return NextResponse.json({error: "Server Erreur"}, {status: 500})
    }
}