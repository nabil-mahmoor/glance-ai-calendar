"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"; // Arrows
import Image from "next/image";

const words = [
  "AI Powered Calendar",
  "Amazing AI Analyser",
  "Personal Assistant",
  "Seamless Integration",
  "Stress-Free",
];
const subtexts = [
  "Your Personal Assistant and AI orchestrator that turns photos, voice, and text into a perfect, conflict-free schedule.",
  "Share your file that include Event details ( voice, image or text etc.)  with AI for analyse and save the event.",
  "From a photo of a flyer to a quick voice memo, our AI understands your life. It syncs your world and resolves conflicts before they even happen",
  "Snap a photo, speak a task, or text a plan. Our AI orchestrator instantly builds the ultimate schedule tailored to your priorities and habits",
  "Eliminate the mental clutter of scheduling. Our intelligent assistant transforms your unstructured data into a flawless, automated routine",
];

export default function Welcome({ session }: { session: Session | null }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for right, -1 for left

  // Determine the target page based on login status
  const user = session?.user;
  const tryNowHref = user ? "/dashboard" : "/home";

  // Auto play
  useEffect(() => {
    const timer = setInterval(() => {
      nextStep();
    }, 4000);
    return () => clearInterval(timer);
  }, [index]);

  const nextStep = () => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % words.length);
  };

  const prevStep = () => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  // Animation variants - left to right
  const variants = {
    initial: (direction: number) => ({
      opacity: 0,
      x: direction > 0 ? 100 : -100, // change the direction based on navigation
    }),
    animate: {
      opacity: 1,
      x: 0,
    },
    exit: (direction: number) => ({
      opacity: 0,
      x: direction > 0 ? -100 : 100,
    }),
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#0a0c10] text-white">
      {/* Background Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[60%] bg-blue-900/20 blur-[120px] rounded-full animate-glow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[60%] bg-indigo-900/20 blur-[120px] rounded-full animate-glow" />
      </div>

      {/* background images */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-25 mix-blend-screen overflow-hidden">
        {/* img rotation */}
        <div className="absolute inset-[-20%] -rotate-12">
          <Image
            src="/calendar.png"
            alt="background"
            height={680}
            width={680}
            className="object-cover"
            style={{ justifySelf: "right", marginTop: "13%" }}
            priority
          />
        </div>

        <Image
          src="/bell.png"
          alt="background"
          height={750}
          width={750}
          className="object-cover"
          style={{ justifySelf: "left", marginLeft: "-13%", marginTop: "-3%" }}
          priority
        />

        <div className="absolute inset-0 bg-linear-to-b from-transparent via-[#0a0c10]/80 to-[#0a0c10]/90" />
      </div>

      {/* Side Arrows */}
      <button
        onClick={prevStep}
        className="hidden sm:block absolute left-4 md:left-8 z-20 p-2 hover:bg-white/10 rounded-full transition top-2/6 -translate-y-1/2"
      >
        <CaretLeftIcon size={32} weight="bold" />
      </button>
      <button
        onClick={nextStep}
        className="hidden sm:block absolute right-4 md:right-8 z-20 p-2 hover:bg-white/10 rounded-full transition top-2/6 -translate-y-1/2"
      >
        <CaretRightIcon size={32} weight="bold" />
      </button>

      {/* Main Content */}
      <div className="z-10 text-center px-4 max-w-4xl mb-20 sm:mb-50">
        <p className="text-gray-400 text-xs sm:text-sm uppercase tracking-[0.2em] my-2">
          Get Started
        </p>

        {/* Animated Heading */}
        <div className="h-32 sm:h-28 flex items-center justify-center overflow-hidden my-4 sm:my-8 mt-auto">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.h1
              key={words[index]}
              custom={direction}
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight absolute px-4"
            >
              {words[index]}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* Animated Subtext */}
        <div className="h-32 sm:h-18 my-5 flex items-start sm:items-center justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.p
              key={subtexts[index]}
              custom={direction}
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-gray-400 text-sm sm:text-base md:text-md max-w-xl mx-auto leading-relaxed px-2"
            >
              {subtexts[index]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Dots Indicator */}
        <div className="flex gap-3 justify-center my-8 mt-auto">
          {words.map((_, i) => (
            <div
              key={i}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                index === i ? "w-8 bg-white" : "w-2 bg-white/20"
              }`}
            />
          ))}
        </div>

        {/* Try Now Button */}
        <Link
          href={tryNowHref}
          className="px-12 py-4 bg-transparent border border-gray-500 rounded-full text-lg font-medium hover:bg-white hover:text-black transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
        >
          Try Now
        </Link>
      </div>
    </div>
  );
}
