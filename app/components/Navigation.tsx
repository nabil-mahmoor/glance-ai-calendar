"use client";

import Image from "next/image";
import Link from "next/link";
import { SignOutIcon } from "@phosphor-icons/react";
import { signOut } from "@/lib/actions/auth-actions";

export default function Navigation({ session }: { session: Session | null }) {
  const user = session?.user;

  if (session) {
    console.log(session);
  } else {
    console.log("Session doesn't exist");
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 sm:h-24">
          <Link href="/" className="text-2xl sm:text-3xl md:text-4xl font-(family-name:--font-bruno-ace)">
            Glance
          </Link>
          {user ? (
            <div className="flex items-center gap-4">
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
                  <p className="text-gray-400 text-xs hidden sm:block">{user.email}</p>
                </div>
              </div>
              <button
                onClick={async () => {
                  try {
                    await signOut();
                  } catch (error) {
                    console.error("Sign out error:", error);
                  }
                }}
                className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                title="Sign out"
              >
                <SignOutIcon size={20} weight="bold" />
              </button>
            </div>
          ) : (
            <div></div>
          )}
        </div>
      </div>
    </header>
  );
}
