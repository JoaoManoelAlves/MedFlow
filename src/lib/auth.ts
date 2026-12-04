import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma"; // your prisma client instance

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", // or "mysql", "sqlite", ...etc
    }),
    emailAndPassword: {enabled: true, minPasswordLength: 6},
    user: {
        additionalFields: {
            role:{
                type: "string",
                required: false,
                defaultValue: "PATIENT",
                input: false
            }
        }
    },
    plugins: [nextCookies()],
});

// O Better Auth retorna null quando não há sessão. undefined indica falha na consulta.
export async function getActionSession() {
    try {
        return await auth.api.getSession({ headers: await headers() });
    } catch (error) {
        unstable_rethrow(error);
        return undefined;
    }
}