"use client";

import Link from 'next/link';
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="relative min-h-screen">
      {/* Global CSS style for hide footer */}
      <style jsx global>{`
        footer {
          display: none !important;
        }
      `}</style>

    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#0a0c10] text-white">
      
      {/* Background Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[60%] bg-blue-900/20 blur-[120px] rounded-full animate-glow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[60%] bg-indigo-900/20 blur-[120px] rounded-full animate-glow" />
      </div>

      <div className="z-10 text-center px-4 mb-48">
        {/* Animated 404 Text */}
        <motion.h1 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-[150px] font-bold leading-none tracking-tighter text-white/10"
        >
          404
        </motion.h1>

        <h2 className="text-3xl font-semibold mb-4 mt-[-40px]">Oops! Page Not Found</h2>
        
        <p className="text-gray-400 mb-10 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved. 
          Let's get you back on track.
        </p>

        {/* Back to Home Button */}
        <Link href="/" className="px-12 py-4 bg-transparent border border-gray-500 rounded-full text-lg font-medium hover:bg-white hover:text-black transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
            Back to Home
        </Link>
      </div>
    </div>
    </div>
  );
}