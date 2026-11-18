import RegisterForm from "@/components/forms/signup-input-form";

export default async function SignUpPage() {
    return(
        <>
            <div className="flex flex-col w-full items-center gap-3">
                <h1>Sign Up Page</h1>
                <RegisterForm/>
            </div>
        </>
    )
}