import { Logo } from "@/components/site/Logo";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/admin-site/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/admin-site";
  const linkError = sp.error === "link";
  return (
    <main className="hero-glow flex min-h-screen flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <Logo />
        <div className="card mt-10 p-8">
          <h1 className="text-2xl tracking-[-0.025em]">Team sign in</h1>
          <p className="mt-1 text-[0.9rem] text-ink-3">Website content, showcase and leads.</p>
          {linkError && <p className="mt-4 border-l-2 border-alert bg-alert/5 px-3 py-2 text-sm">That link has expired or was already used. Request a new one.</p>}
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
