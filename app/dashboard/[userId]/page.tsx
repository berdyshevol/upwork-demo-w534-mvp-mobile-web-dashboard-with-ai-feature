import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui";
import { getUser, users } from "@/lib/users";

export function generateStaticParams() {
  return users.map((user) => ({ userId: user.id }));
}

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const user = getUser(userId);
  if (!user) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/dashboard"
        className="text-sm text-indigo-600 hover:underline"
      >
        &larr; All team members
      </Link>
      <Card className="mt-4 p-6 sm:p-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.avatarUrl}
            alt=""
            className="h-20 w-20 rounded-full"
          />
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold">{user.name}</h1>
            <p className="break-all text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <h2 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Bio
        </h2>
        <p data-testid="user-bio" className="mt-2 text-slate-700">
          {user.bio}
        </p>
      </Card>
      <p className="mt-4 text-sm text-slate-600">
        Long bio? Paste it into the{" "}
        <Link
          href="/dashboard/ai"
          className="text-indigo-600 hover:underline"
        >
          AI summarizer
        </Link>{" "}
        to condense it.
      </p>
    </div>
  );
}
