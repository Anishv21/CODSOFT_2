import {NextRequest,NextResponse} from "next/server";import {prisma} from "@/lib/prisma";
const allowed=["PENDING","CONFIRMED","SEATED","COMPLETED","CANCELLED"];
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){try{const {id}=await params;const b=await req.json();if(!allowed.includes(b.status))return NextResponse.json({error:"Invalid status"},{status:400});return NextResponse.json(await prisma.reservation.update({where:{id},data:{status:b.status}}));}catch{return NextResponse.json({error:"Reservation not found"},{status:404});}}
