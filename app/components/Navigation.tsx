"use client";

import Image from "next/image";
import Link from "next/link";

export default function Navigation({ session }: { session: Session | null }) {
  const user = session?.user;

  if (session) {
    console.log("Nav: Session exist --> ", session);
  } else {
    console.log("Nav: Session not exist");
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 sm:h-24">
          <Link href="/" className="text-2xl sm:text-3xl md:text-4xl font-[family-name:var(--font-bruno-ace)]">
            Glance
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <Image
                className="h-10 w-10 rounded-full ring-2 ring-white/20"
                width={40}
                height={40}
                src={user.image || ""}
                alt="Profile image"
              />
              <div className="flex flex-col">
                <p className="text-white font-medium text-sm">{user.name}</p>
                <p className="text-gray-400 text-xs">{user.email}</p>
              </div>
            </div>
          ) : (
            <div></div>
          )}
        </div>
      </div>
    </header>
  );
}
