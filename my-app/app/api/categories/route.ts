import {prisma} from '@/app/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(){
    try{
        const categories = await prisma.category.findMany();
        return NextResponse.json(categories);
    }catch(error){
        return NextResponse.json({error: 'Erreur serveur'}, { status: 500})
    }
}
export async function POST(request: Request): Promise<Response>{
    try{
        const body: { name?: string } = await request.json();
        if(!body.name){
            return NextResponse.json({error: 'Le nom est requis'}, { status: 400})
        }
        const category = await prisma.category.create({data: { name: body.name}});
        return NextResponse.json(category, {status: 201})
    }catch(error){
        return NextResponse.json({ error: 'Erreur serveur'}, {status: 500 })
    }
}

export async function DELETE(){
    try{
        await prisma.category.deleteMany();
       return NextResponse.json({message: "Tout categories supprimées"} ) 
    }catch(error){
        return NextResponse.json({error: "Erreur serveur"}, {status: 500})
    }
}