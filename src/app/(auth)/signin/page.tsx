import LoginForm from "@/components/forms/signin-input-form";

export default async function SignInPage() {
    return(
        <>
            <div className="flex flex-col w-full items-center gap-3">
                <h1>Sign In Page</h1>
                <LoginForm/>
            </div>
        </>
    )
}