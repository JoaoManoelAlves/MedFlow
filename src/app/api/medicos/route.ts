import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    const medicos = await prisma.medico.findMany()
    return NextResponse.json({medicos})
}