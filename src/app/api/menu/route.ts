import { NextResponse } from "next/server"; import { prisma } from "@/lib/prisma";
export async function GET(){try{return NextResponse.json(await prisma.menuCategory.findMany({include:{items:{where:{isAvailable:true},orderBy:{name:"asc"}}},orderBy:{name:"asc"}}));}catch{return NextResponse.json({error:"Could not load menu. Run migration and seed first."},{status:500});}}
