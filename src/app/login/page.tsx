import { redirect } from "next/navigation";
import { CakeSlice } from "lucide-react";

import { LoginForm } from "@/components/login-form";
import { getCurrentUser, hasUsers } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  if (!(await hasUsers())) redirect("/setup");

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cocoa text-caramel-light">
            <CakeSlice className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Sobremesas da Paula</h1>
          <p className="mt-1 text-sm text-cocoa-light">Gestão de encomendas e pagamentos</p>
        </div>

        <div className="card p-7">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
