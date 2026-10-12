import { prisma } from '@/app/lib/prisma'
import { error } from 'console';
import { NextResponse } from 'next/server'



export async function GET() {

    try {
        const location = await prisma.location.findMany({
            where : {deletedAt: null}
        });
        return NextResponse.json(location);
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }

}
//je dois faire une restiction suele l'admin peut ajoutes les localisations
export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (!body.ville) {
           return NextResponse.json({ error: "La ville est requis" }, { status: 400 })
        }
        if (body.ville.trim() == " ") {
           return NextResponse.json({ error: "Le nom de ville est requis" }, { status: 400 })
        }

        const location = await prisma.location.create({
            data: { ville: body.ville }
        })
        return NextResponse.json(location);
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: "Erreur server" }, { status: 500 })
    }
}

//Danger//
//je dois faire une restiction suele l'admin peut supprimer les localisations
export async function DELETE(){
    try{
        await prisma.location.deleteMany();
        return NextResponse.json({message:"Toutes les localisations sont supprimée"})
    }catch(error){
        console.error(error)
        return NextResponse.json({error: "Erreur serveur"}, {status: 500});
    }
}
function isPrismaNotFoundError(error: unknown): error is { code: 'P2025' } {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025'
}