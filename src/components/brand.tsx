import Image from "next/image"

import logo from "@/static/logo.png"
import mainLogo from "@/static/main-logo.png"

export function Brand({
  variant = "compact",
}: {
  variant?: "compact" | "main"
}) {
  if (variant === "main") {
    return (
      <Image
        src={mainLogo}
        alt="MediFlow"
        unoptimized
        className="block h-auto w-28 rounded-xl bg-scrim p-3 sm:w-36"
      />
    )
  }

  return (
    <span className="inline-flex items-center gap-2.5 text-xl leading-none font-semibold tracking-tight">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-foreground p-1.5">
        <Image
          src={logo}
          alt=""
          unoptimized
          className="size-full object-contain"
        />
      </span>
      MediFlow
    </span>
  )
}
