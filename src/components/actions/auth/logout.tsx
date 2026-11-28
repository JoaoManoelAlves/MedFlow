"use server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export async function logout() {
    await auth.api.signOut({
        headers: await headers(),
    })
    return redirect("/signin")
}