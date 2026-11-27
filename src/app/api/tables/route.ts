import {NextResponse} from "next/server";import {prisma} from "@/lib/prisma";
export async function GET(){try{return NextResponse.json(await prisma.restaurantTable.findMany({include:{reservations:{where:{status:{in:["PENDING","CONFIRMED","SEATED"]}}}},orderBy:{tableNumber:"asc"}}));}catch{return NextResponse.json({error:"Could not load tables"},{status:500});}}
