"use client";
import { useActionState, useState } from "react";
import { ResultBanner, SubmitButton } from "@/components/admin/client";
import { initialResult } from "@/lib/admin/result";
import { resetPasswordAction, signInAction } from "./actions";

const inputCls = "mt-2 block w-full rounded-md border border-white/40 bg-navy-950 px-3 py-2.5 text-ink focus:border-accent";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(signInAction, initialResult);
  const [resetState, resetAction] = useActionState(resetPasswordAction, initialResult);
  // Controlled so a failed attempt doesn't clear the address (React resets uncontrolled fields after actions).
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="mt-6 space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label text-ink-2">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label htmlFor="password" className="label text-ink-2">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" className={inputCls} />
      </div>
      <SubmitButton className="w-full">Sign in</SubmitButton>
      <button formAction={resetAction} formNoValidate className="block w-full text-center text-[0.85rem] text-ink-3 underline hover:text-ink">
        Forgot password? Email me a reset link
      </button>
      <ResultBanner state={resetState.message ? resetState : state} />
    </form>
  );
}
