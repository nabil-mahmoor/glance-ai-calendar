"use client";

import { signOut } from "@/lib/actions/auth-actions";
import { SignOutIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";

export default function Navigation({ session }: { session: Session | null }) {
  const user = session?.user;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a0c10]/5 backdrop-blur-md rounded-lg shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 sm:h-24">
          <Link
            href="/"
            className="text-2xl sm:text-3xl md:text-4xl font-(family-name:--font-bruno-ace)"
          >
            Glance
          </Link>

          {user ? (
            <div className="flex items-center gap-2 sm:gap-4">
              {/* User Profile Section */}
              <div className="group relative flex items-center gap-3">
                <Image
                  className="h-10 w-10 rounded-full ring-2 ring-white/10"
                  width={40}
                  height={40}
                  src={user.image || ""}
                  alt="Profile image"
                />

                {/* hidden in mobile screens */}
                <div className="hidden sm:flex flex-col">
                  <p className="text-white font-medium text-sm">{user.name}</p>
                  <p className="text-gray-400 text-xs">{user.email}</p>
                </div>

                {/* Mobile Tooltip - පින්තූරය උඩ click/hover කළාම විතරක් පේන email එක */}
                <div className="absolute top-full right-0 mt-2 scale-0 group-hover:scale-100 sm:group-hover:scale-0 transition-all origin-top-right z-50">
                  <div className="bg-[#1a1d24] border border-white/10 px-3 py-2 rounded-lg shadow-2xl">
                    <p className="text-white text-[10px] whitespace-nowrap">
                      {user.email}
                    </p>
                  </div>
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
                className="p-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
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
