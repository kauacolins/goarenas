import type { Metadata } from "next";
import Link from "next/link";
import { LogoArena } from "@/components/logo-arena";
import { EsqueciSenhaForm } from "@/components/auth/esqueci-senha-form";

export const metadata: Metadata = {
  title: "Esqueci minha senha",
};

export default function EsqueciSenhaPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-10 px-4 py-12">
      <Link
        href="/"
        className="flex self-center items-center rounded-md bg-white p-1.5 dark:bg-transparent dark:p-0"
      >
        <LogoArena priority className="h-10 w-auto" />
      </Link>
      <EsqueciSenhaForm />
    </div>
  );
}
