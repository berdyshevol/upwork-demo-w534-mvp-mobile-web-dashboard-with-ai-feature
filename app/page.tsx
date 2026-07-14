"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Label } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [identity, setIdentity] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Mock session: a client-side flag only — no real auth in this PoC.
    window.sessionStorage.setItem(
      "pulseboard-session",
      JSON.stringify({ user: identity || "guest", mock: true })
    );
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto mt-8 max-w-md sm:mt-16">
      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">Sign in to Pulseboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Demo login — any credentials are accepted. A client-side session flag
          stands in for real authentication in this proof of concept.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="identity">Email or username</Label>
            <Input
              id="identity"
              name="identity"
              placeholder="you@company.com"
              autoComplete="username"
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>
        <p className="mt-4 text-xs text-slate-500">
          Real authentication, roles and a database are intentionally out of
          scope for this demo.
        </p>
      </Card>
    </div>
  );
}
