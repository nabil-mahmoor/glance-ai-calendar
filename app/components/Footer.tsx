"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer({ session }: { session: Session | null }) {
  const pathname = usePathname();

  if (pathname === "/input") return null;

  const user = session?.user;

  // Determine the target page based on login status
  const tryForFreeHref = user ? "/dashboard" : "/home";
  const tryForFreeActive = user
    ? pathname === "/dashboard"
    : pathname === "/home";

  return (
    <footer className="mx-auto flex flex-col items-center justify-center w-full sticky bottom-5 z-50 bg-[#0a0c10]">
      <div className="w-full max-w-300 h-px bg-linear-to-r from-transparent via-white/20 to-transparent mb-4" />

      {/* put glass effect to container and make separator line as a border */}
      <div className="relative flex items-center bg-gray-900/50 backdrop-blur-md border border-gray-700/50 p-1 rounded-full shadow-2xl overflow-hidden">
        {/* Modern Separator Effect - small glow line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-linear-to-r from-transparent via-blue-500/50 to-transparent" />

        <div className="flex items-center justify-center h-12 px-2 py-1">
          <Link
            href="/"
            className={`px-6 py-2 text-sm font-medium transition rounded-full ${
              pathname === "/"
                ? "bg-gray-800 text-white" // Active state style
                : "text-gray-400 hover:text-white hover:bg-gray-800" // Normal state style
            }`}
          >
            Overview
          </Link>

          <div className="w-px h-4 bg-gray-700 mx-1"></div>

          <Link
            href={tryForFreeHref}
            className={`px-6 py-2 text-sm font-medium transition rounded-full ${
              tryForFreeActive
                ? "bg-gray-800 text-white" // Active state style
                : "text-gray-400 hover:text-white hover:bg-gray-800" // Normal state style
            }`}
          >
            Try for Free
          </Link>
        </div>
      </div>
    </footer>
  );
}
