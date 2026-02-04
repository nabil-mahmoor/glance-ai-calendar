"use client";

import { signOut } from "@/lib/actions/auth-actions";
import { SignOutIcon } from "@phosphor-icons/react/ssr";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

// TODO: Backend - Need API endpoint to fetch Google Calendar events
// TODO: Backend - Need to integrate with Google Calendar API to get user's events
const mockEvents = [
  {
    id: 1,
    title: "HIIT Session",
    description: "Event created by scanning a photo of the gym's lobby poster.",
    time: "08:00",
    position: 15, // percentage position on timeline
    icon: "🏃",
  },
  {
    id: 2,
    title: "Team Meeting",
    description: "Weekly sync with the development team.",
    time: "10:00",
    position: 25,
    icon: "💼",
  },
  {
    id: 3,
    title: "Lunch Break",
    description: "Time to recharge and refuel.",
    time: "12:00",
    position: 40,
    icon: "🍽️",
  },
];

export default function DashboardClient({ session }: { session: Session }) {
  const router = useRouter();
  const [hoveredEvent, setHoveredEvent] = useState<number | null>(null);
  const [mousePosition, setMousePosition] = useState(0);
  const [showSmartAddOptions, setShowSmartAddOptions] = useState(false);

  useEffect(() => {
    // Scroll down slightly on page load for natural centering
    window.scrollTo({ top: 80, behavior: 'smooth' });
  }, []);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const position = ((e.clientX - rect.left) / rect.width) * 100;
    setMousePosition(position);
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black flex flex-col">
      {/* Background Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[15%] right-[20%] w-[600px] h-[600px] bg-blue-600/15 blur-[150px] rounded-full" />
        <div className="absolute bottom-[10%] left-[15%] w-[500px] h-[500px] bg-blue-500/10 blur-[130px] rounded-full" />
        <div className="absolute top-[40%] right-[50%] w-[400px] h-[400px] bg-cyan-500/8 blur-[120px] rounded-full" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col justify-center py-20">
          {/* Heading */}
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              Your Schedule<br />Powered by Context
            </h1>
            <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto">
              Stop manual entry. Upload flyers, voice notes, or text screenshots,<br className="hidden sm:block" />
              and let our AI handle the conflicts and details automatically.
            </p>
          </div>

          {/* Smart Add Button */}
          <div
            className="flex justify-center mb-12"
            onMouseEnter={() => setShowSmartAddOptions(true)}
            onMouseLeave={() => setShowSmartAddOptions(false)}
          >
            <div className="relative">
              {!showSmartAddOptions ? (
                <Link href="/input">
                  <button className="px-6 py-2.5 rounded-lg bg-white text-black text-sm font-medium hover:shadow-lg hover:shadow-white/30 transition-all duration-300">
                    Smart Add
                  </button>
                </Link>
              ) : (
                <div className="flex gap-3">
                  <Link href="/input">
                    <button className="px-6 py-2.5 rounded-lg bg-white text-black text-sm font-medium hover:shadow-lg hover:shadow-white/30 transition-all duration-300 hover:scale-105">
                      Voice Input
                    </button>
                  </Link>
                  <Link href="/input">
                    <button className="px-6 py-2.5 rounded-lg bg-white text-black text-sm font-medium hover:shadow-lg hover:shadow-white/30 transition-all duration-300 hover:scale-105">
                      Upload Image
                    </button>
                  </Link>
                  <Link href="/input">
                    <button className="px-6 py-2.5 rounded-lg bg-white text-black text-sm font-medium hover:shadow-lg hover:shadow-white/30 transition-all duration-300 hover:scale-105">
                      Text Input
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Timeline Section */}
          <div className="relative w-full max-w-6xl mx-auto">
            {/* Timeline Ruler */}
            <div
              className="relative h-20 mb-8"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoveredEvent(null)}
            >
              {/* Ruler Line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-gray-600 to-transparent" />

              {/* Ruler Marks */}
              <div className="absolute top-0 left-0 right-0 flex justify-between">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div key={i} className="relative">
                    <div className={`w-px bg-gray-600 ${i % 4 === 0 ? 'h-4' : 'h-2'}`} />
                  </div>
                ))}
              </div>

              {/* Event Markers */}
              {mockEvents.map((event) => (
                <div
                  key={event.id}
                  className="absolute top-8 transform -translate-x-1/2 cursor-pointer group"
                  style={{ left: `${event.position}%` }}
                  onMouseEnter={() => setHoveredEvent(event.id)}
                  onMouseLeave={() => setHoveredEvent(null)}
                >
                  <div className="relative">
                    {/* Vertical Line to Ruler */}
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-px h-8 bg-red-500" />

                    {/* Icon */}
                    <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-xl hover:bg-white/20 transition-all duration-300">
                      {event.icon}
                    </div>

                    {/* Event Details Card (on hover) */}
                    {hoveredEvent === event.id && (
                      <div className="absolute top-12 left-1/2 transform -translate-x-1/2 w-72 bg-black/90 backdrop-blur-md border border-white/20 rounded-lg p-5 shadow-2xl z-30 mt-2">
                        <div className="flex items-start gap-3 mb-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-sm">{event.icon}</span>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-white font-semibold text-base mb-1">{event.title}</h3>
                          </div>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed pl-11">{event.description}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Horizontal Line Separator */}
            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
