// app/api/upload/signature/route.ts
import { v2 as cloudinary } from 'cloudinary'
import { getAuthUser } from '@/app/lib/auth'
import { NextResponse } from 'next/server'

const ALLOWED_FORMATS = 'jpg,jpeg,png,webp'


//le frontend  reçois une signature du backend, bien sur en verifiant s le user a un token                        
export async function POST(request: Request) {
    try {
        getAuthUser(request)      //car il obtien un token.
        const body = await request.json().catch(() => ({}))
        // Deux dossiers séparés pour garder ton espace Cloudinary organisé
        const FOLDERS: Record<string, string> = {
            avatar: 'freeads/avatars',
            ad: 'freeads/ads'
        }
        const folder = FOLDERS[body.type]
        if (!folder) {
            return NextResponse.json({ error: "Type invalide (avatar ou ad)" }, { status: 400 })
        }
        const timestamp = Math.round(Date.now() / 1000)
        const signature = cloudinary.utils.api_sign_request(
            { timestamp, folder}, //allowed_formats: ALLOWED_FORMATS 
            process.env.CLOUDINARY_API_SECRET as string
        )   
        return NextResponse.json({
            signature,
            timestamp,//expire au bout d’une heure environ
            folder,
            //allowedFormats: ALLOWED_FORMATS,
            apiKey: process.env.CLOUDINARY_API_KEY,
            cloudName: process.env.CLOUDINARY_CLOUD_NAME
        })
    } catch (error) {
        if (error instanceof Error && error.message === 'ACCES NON AUTORISE') {
            return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
        }
        console.error(error)
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }
}