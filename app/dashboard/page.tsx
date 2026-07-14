import Link from "next/link";
import { Card } from "@/components/ui";
import { users } from "@/lib/users";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Team members</h1>
      <p className="mt-1 text-sm text-slate-600">
        {users.length} seeded profiles from the demo dataset. Click a card to
        open the profile, or summarize a bio with the AI tool.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((user) => (
          <Link
            key={user.id}
            href={`/dashboard/${user.id}`}
            data-testid="user-card"
            className="block"
          >
            <Card className="h-full p-4 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.avatarUrl}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-full"
                />
                <div className="min-w-0">
                  <p
                    data-testid="user-name"
                    className="truncate font-medium text-slate-900"
                  >
                    {user.name}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                {user.bio}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
