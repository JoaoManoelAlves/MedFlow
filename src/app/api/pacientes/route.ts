import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    const pacientes = await prisma.paciente.findMany()
    return NextResponse.json({pacientes})
}