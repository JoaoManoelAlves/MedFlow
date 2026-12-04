"use server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { redirect, unstable_rethrow } from "next/navigation"

export async function logout() {
    try {
        await auth.api.signOut({ headers: await headers() })
    } catch (error) {
        unstable_rethrow(error)
        return { error: "Não foi possível sair da conta. Tente novamente." }
    }
    redirect("/signin")
}
