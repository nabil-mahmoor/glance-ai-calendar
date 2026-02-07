"use client";

import { useState, useRef, useMemo } from "react";
import {
    SparkleIcon,
    MicrophoneIcon,
    PaperPlaneTiltIcon,
    ImageIcon,
    LinkIcon,
    DotsNineIcon,
    ListBulletsIcon,
    ClockCounterClockwiseIcon,
    CaretLeftIcon,
    CaretRightIcon,
    PlusIcon,
    PencilSimpleIcon,
    TrashIcon,
    CheckSquareIcon,
    ClockIcon,
    CalendarIcon
} from "@phosphor-icons/react";

const categories = [
    { name: "Personal", color: "bg-red-500" },
    { name: "Social", color: "bg-pink-500" },
    { name: "Work", color: "bg-green-500" },
    { name: "Pending...", color: "bg-gray-500" },
];

// Helper function to get calendarIcon days for a given month/year
function getCalendarIconDays(year: number, month: number) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

    const days: (number | null)[] = [];

    // Add empty slots for days before the first of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
        days.push(null);
    }

    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(i);
    }

    return days;
}

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export default function InputClient({ session }: { session: Session }) {
    const [inputMessage, setInputMessage] = useState("");
    const [dragActive, setDragActive] = useState(false);
    const [showTasksModal, setShowTasksModal] = useState(false);
    const [showAIHistoryModal, setShowAIHistoryModal] = useState(false);
    const [showCalendarIconView, setShowCalendarIconView] = useState(false);
    const [calendarIconViewType, setCalendarIconViewType] = useState<'year' | 'month' | 'week' | 'day'>('month');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Mock tasks data
    // TODO: Backend - Need API endpoint to fetch and manage tasks
    const [tasks, setTasks] = useState([
        {
            id: 1,
            title: "Tech Networking Night",
            timestamp: "just now",
            completed: false
        },
        {
            id: 2,
            title: "Proposal Submission - dev{thon}",
            timestamp: "5 hours ago",
            completed: false
        }
    ]);

    // Mock AI History data
    // TODO: Backend - Need API endpoint to fetch AI conversation history
    const [aiHistory, setAIHistory] = useState([
        {
            id: 1,
            query: "Create event for team meeting tomorrow at 2pm",
            response: "I've added 'Team Meeting' to your calendarIcon for tomorrow at 2:00 PM.",
            timestamp: "2 hours ago",
            type: "calendarIcon" as const
        },
        {
            id: 2,
            query: "Analyze the uploaded conference flyer",
            response: "I've extracted the event details: Tech Conference 2026, March 15-17, San Francisco.",
            timestamp: "1 day ago",
            type: "image" as const
        },
        {
            id: 3,
            query: "Remind me about the dentist appointment",
            response: "Reminder set for Dentist Appointment on Friday at 10:00 AM.",
            timestamp: "3 days ago",
            type: "reminder" as const
        }
    ]);

    // CalendarIcon state
    const today = new Date();
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());

    // Calculate calendarIcon days
    const calendarIconDays = useMemo(() =>
        getCalendarIconDays(currentYear, currentMonth),
        [currentYear, currentMonth]
    );

    // Navigate to previous month
    const previousMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    // Navigate to next month
    const nextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    // Check if a date is today
    const isToday = (day: number | null) => {
        if (!day) return false;
        return (
            day === today.getDate() &&
            currentMonth === today.getMonth() &&
            currentYear === today.getFullYear()
        );
    };


    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        // TODO: Backend - Need API endpoint to handle file uploads
        // Process the dropped files here
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            console.log("Files dropped:", e.dataTransfer.files);
        }
    };

    const handleFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // TODO: Backend - Need API endpoint to handle file uploads
        if (e.target.files && e.target.files[0]) {
            console.log("File selected:", e.target.files[0]);
        }
    };

    const handleSubmit = () => {
        // TODO: Backend - Need API endpoint to process user input
        if (inputMessage.trim()) {
            console.log("Submitting message:", inputMessage);
            setInputMessage("");
        }
    };

    return (
        <div className="relative w-full h-full bg-black flex flex-col overflow-hidden">
            {/* Background Glows - same as dashboard */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[15%] right-[20%] w-150 h-150 bg-blue-600/15 blur-[150px] rounded-full" />
                <div className="absolute bottom-[10%] left-[15%] w-125 h-125 bg-blue-500/10 blur-[130px] rounded-full" />
                <div className="absolute top-[40%] right-[50%] w-100 h-100 bg-cyan-500/8 blur-[120px] rounded-full" />
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex-1 flex overflow-hidden">
                {/* Left Sidebar - Dynamic width based on calendarIcon view */}
                {!showCalendarIconView ? (
                    <div className="hidden md:block w-80 shrink-0 px-4 py-4 flex-col">
                        {/* Tasks Section */}
                        <div className="mb-3">
                            <button
                                onClick={() => setShowTasksModal(true)}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all"
                            >
                                <ListBulletsIcon size={16} className="text-white" weight="bold" />
                                <span className="text-white text-xs font-medium">Tasks</span>
                            </button>
                        </div>

                        {/* AI History Section */}
                        <div className="mb-4">
                            <button
                                onClick={() => setShowAIHistoryModal(true)}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-all"
                            >
                                <ClockCounterClockwiseIcon size={16} className="text-white/70" />
                                <span className="text-white/70 text-xs font-medium">AI History</span>
                            </button>
                        </div>

                        {/* CalendarIcon */}
                        <div className="mb-4">
                            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3">
                                {/* Month Header */}
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-white/70 text-[10px] font-medium">
                                        {MONTH_NAMES[currentMonth]} {currentYear}
                                    </span>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={previousMonth}
                                            className="text-white/50 hover:text-white transition-colors"
                                        >
                                            <CaretLeftIcon size={12} weight="bold" />
                                        </button>
                                        <button
                                            onClick={nextMonth}
                                            className="text-white/50 hover:text-white transition-colors"
                                        >
                                            <CaretRightIcon size={12} weight="bold" />
                                        </button>
                                    </div>
                                </div>

                                {/* CalendarIcon Grid */}
                                <div className="grid grid-cols-7 gap-0.5">
                                    {/* Day Headers */}
                                    {['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].map((day) => (
                                        <div key={day} className="text-center text-white/40 text-[8px] font-medium py-0.5">
                                            {day}
                                        </div>
                                    ))}

                                    {/* CalendarIcon Days */}
                                    {calendarIconDays.map((day, index) => {
                                        const todayHighlight = isToday(day);

                                        return (
                                            <div
                                                key={index}
                                                className={`
                                                    aspect-square flex items-center justify-center text-[10px] rounded cursor-pointer transition-all
                                                    ${!day ? 'invisible' : ''}
                                                    ${todayHighlight ? 'bg-blue-500 text-white font-semibold' : ''}
                                                    ${day && !todayHighlight ? 'text-white/70 hover:bg-white/10' : ''}
                                                `}
                                            >
                                                {day}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Categories */}
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 mb-3">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-1.5">
                                    <DotsNineIcon size={14} className="text-white" weight="bold" />
                                    <span className="text-white text-xs font-semibold">Categories</span>
                                </div>
                                <button className="text-white/70 hover:text-white transition-colors">
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                                        <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-1.5">
                                {categories.map((category) => (
                                    <div key={category.name} className="flex items-center gap-1.5">
                                        <div className={`w-1.5 h-1.5 rounded-full ${category.color}`} />
                                        <span className="text-white/70 text-[10px]">{category.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* CalendarIcon View Button */}
                        <div>
                            <button
                                onClick={() => setShowCalendarIconView(true)}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 transition-all text-blue-300 hover:text-blue-200"
                            >
                                <CalendarIcon size={16} weight="bold" />
                                <span className="text-xs font-medium">CalendarIcon View</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex w-full md:w-3/4 shrink-0 flex-col overflow-hidden border-r border-white/10 bg-black z-20 md:bg-transparent">
                        {/* CalendarIcon View Header */}
                        <div className="shrink-0 px-4 md:px-6 py-4 border-b border-white/10">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setShowCalendarIconView(false)}
                                        className="text-white/70 hover:text-white transition-colors"
                                    >
                                        <CaretLeftIcon size={24} weight="bold" />
                                    </button>
                                    <h2 className="text-xl md:text-2xl font-bold text-white">Calendar View</h2>
                                </div>
                                <div className="flex gap-1 md:gap-2 bg-white/5 md:bg-black/40 p-1 rounded-lg overflow-x-auto">
                                    <button
                                        onClick={() => setCalendarIconViewType('day')}
                                        className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${calendarIconViewType === 'day'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                            }`}
                                    >
                                        Day
                                    </button>
                                    <button
                                        onClick={() => setCalendarIconViewType('week')}
                                        className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${calendarIconViewType === 'week'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                            }`}
                                    >
                                        Week
                                    </button>
                                    <button
                                        onClick={() => setCalendarIconViewType('month')}
                                        className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${calendarIconViewType === 'month'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                            }`}
                                    >
                                        Month
                                    </button>
                                    <button
                                        onClick={() => setCalendarIconViewType('year')}
                                        className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${calendarIconViewType === 'year'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                            }`}
                                    >
                                        Year
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* CalendarIcon Content - Scrollable */}
                        <div className="flex-1 overflow-hidden px-4 md:px-6 py-6 flex flex-col">
                            {/* Day View */}
                            {calendarIconViewType === 'day' && (
                                <div className="flex flex-col h-full">
                                    <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretLeftIcon size={24} weight="bold" />
                                        </button>
                                        <h3 className="text-lg md:text-xl font-semibold text-white">
                                            Saturday, January 9
                                        </h3>
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretRightIcon size={24} weight="bold" />
                                        </button>
                                    </div>
                                    <div className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden flex-1 flex flex-col">
                                        <div className="grid grid-cols-12 border-b border-white/10 p-4 bg-white/5 shrink-0">
                                            <div className="col-span-3 md:col-span-2 text-white/40 text-xs md:text-sm font-semibold">GMT +5</div>
                                            <div className="col-span-9 md:col-span-10 text-white text-sm md:text-base font-semibold">
                                                9 Jan, Saturday
                                            </div>
                                        </div>
                                        <div className="flex-1 overflow-y-auto">
                                            {Array.from({ length: 24 }).map((_, hour) => (
                                                <div key={hour} className="grid grid-cols-12 border-b border-white/5 hover:bg-white/5 transition-colors">
                                                    <div className="col-span-3 md:col-span-2 p-2 md:p-4 text-white/40 text-xs md:text-sm text-right pr-4 md:pr-6">
                                                        {String(hour).padStart(2, '0')}:00
                                                    </div>
                                                    <div className="col-span-9 md:col-span-10 p-2 md:p-4 border-l border-white/5 min-h-16 md:min-h-20">
                                                        {hour === 18 && (
                                                            <div className="bg-yellow-500 text-black p-2 md:p-4 rounded-lg font-medium text-xs md:text-base">
                                                                18:00 Tech Networking Night
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Week View */}
                            {calendarIconViewType === 'week' && (
                                <div className="flex flex-col h-full">
                                    <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretLeftIcon size={24} weight="bold" />
                                        </button>
                                        <h3 className="text-lg md:text-xl font-semibold text-white">Week 2 - January {currentYear}</h3>
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretRightIcon size={24} weight="bold" />
                                        </button>
                                    </div>
                                    <div className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden flex-1 flex flex-col overflow-x-auto">
                                        <div className="min-w-[600px]">
                                            {/* Week Header */}
                                            <div className="grid grid-cols-8 border-b border-white/10 bg-white/5 shrink-0">
                                                <div className="p-4 text-white/40 text-sm font-semibold">GMT +5</div>
                                                {['4 Mon', '5 Tue', '6 Wed', '7 Thu', '8 Fri', '9 Sat', '10 Sun'].map((day, i) => (
                                                    <div key={i} className={`p-4 text-center ${i === 4 ? 'bg-blue-500/20' : ''}`}>
                                                        <span className={`text-sm font-semibold ${i === 4 ? 'text-blue-300' : 'text-white/80'}`}>
                                                            {day}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                            {/* Time Slots */}
                                            <div className="flex-1 overflow-y-auto">
                                                {Array.from({ length: 24 }).map((_, hour) => (
                                                    <div key={hour} className="grid grid-cols-8 border-b border-white/5 hover:bg-white/5 transition-colors">
                                                        <div className="p-3 text-white/40 text-sm text-right pr-4">
                                                            {String(hour).padStart(2, '0')}:00
                                                        </div>
                                                        {Array.from({ length: 7 }).map((_, day) => (
                                                            <div key={day} className="p-3 border-l border-white/5 min-h-16">
                                                                {hour === 11 && day === 4 && (
                                                                    <div className="bg-cyan-500 text-white text-sm p-2 rounded font-medium">
                                                                        Tech Netw...
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Month View */}
                            {calendarIconViewType === 'month' && (
                                <div className="max-w-5xl mx-auto h-full flex flex-col w-full">
                                    <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                                        <button onClick={previousMonth} className="text-white/70 hover:text-white transition-colors">
                                            <CaretLeftIcon size={24} weight="bold" />
                                        </button>
                                        <h3 className="text-xl md:text-2xl font-semibold text-white">
                                            {MONTH_NAMES[currentMonth]} {currentYear}
                                        </h3>
                                        <button onClick={nextMonth} className="text-white/70 hover:text-white transition-colors">
                                            <CaretRightIcon size={24} weight="bold" />
                                        </button>
                                    </div>
                                    <div className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-8 flex-1 flex flex-col">
                                        <div className="grid grid-cols-7 gap-2 md:gap-6 mb-4 md:mb-6">
                                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                                                <div key={day} className="text-center text-white/60 text-xs md:text-base font-semibold">
                                                    {day}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="grid grid-cols-7 gap-2 md:gap-6 flex-1">
                                            {calendarIconDays.map((day, index) => (
                                                <div
                                                    key={index}
                                                    className={`
                                                        aspect-square flex items-center justify-center text-sm md:text-xl rounded-lg md:rounded-xl cursor-pointer transition-all
                                                        ${!day ? 'invisible' : ''}
                                                        ${isToday(day) ? 'bg-blue-500 text-white font-bold ring-2 md:ring-4 ring-blue-400' : 'text-white/80 hover:bg-white/10'}
                                                    `}
                                                >
                                                    {day}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Year View */}
                            {calendarIconViewType === 'year' && (
                                <div className="h-full flex flex-col overflow-y-auto">
                                    <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretLeftIcon size={24} weight="bold" />
                                        </button>
                                        <h3 className="text-xl md:text-2xl font-semibold text-white">
                                            {currentYear}
                                        </h3>
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretRightIcon size={24} weight="bold" />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pb-20 md:pb-0">
                                        {Array.from({ length: 12 }).map((_, monthIndex) => (
                                            <div key={monthIndex} className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                                                <h3 className="text-white text-base font-semibold mb-3 flex items-center justify-between">
                                                    {MONTH_NAMES[monthIndex]}
                                                    {monthIndex === 0 && <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-xs">2</span>}
                                                </h3>
                                                <div className="grid grid-cols-7 gap-1">
                                                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                                                        <div key={i} className="text-center text-white/40 text-[10px] font-medium">
                                                            {day}
                                                        </div>
                                                    ))}
                                                    {getCalendarIconDays(currentYear, monthIndex).map((day, i) => (
                                                        <div
                                                            key={i}
                                                            className={`
                                                                aspect-square flex items-center justify-center text-[10px] rounded cursor-pointer transition-all
                                                                ${!day ? 'invisible' : ''}
                                                                ${isToday(day) && monthIndex === today.getMonth() ? 'bg-blue-500 text-white font-semibold' : 'text-white/70 hover:bg-white/10'}
                                                            `}
                                                        >
                                                            {day}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}


                {/* Main Content Area - Always visible */}
                <div className={`flex-1 flex flex-col overflow-hidden ${showCalendarIconView ? 'hidden md:flex' : 'flex'}`}>
                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-4">
                        <div className="max-w-3xl mx-auto">

                            {/* Mobile Calendar View, Tasks, & AI History Buttons */}
                            <div className="md:hidden mb-4 grid grid-cols-3 gap-2">
                                <button
                                    onClick={() => setShowCalendarIconView(true)}
                                    className="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300 hover:bg-blue-500/20 transition-all"
                                >
                                    <CalendarIcon size={20} weight="bold" />
                                    <span className="text-[10px] font-medium">Calendar</span>
                                </button>
                                <button
                                    onClick={() => setShowTasksModal(true)}
                                    className="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
                                >
                                    <ListBulletsIcon size={20} weight="bold" />
                                    <span className="text-[10px] font-medium">Tasks</span>
                                </button>
                                <button
                                    onClick={() => setShowAIHistoryModal(true)}
                                    className="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-all"
                                >
                                    <ClockCounterClockwiseIcon size={20} weight="bold" />
                                    <span className="text-[10px] font-medium">AI History</span>
                                </button>
                            </div>

                            {/* Top Input with Icon */}
                            <div className="relative mb-4">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                                    <SparkleIcon size={16} className="text-white/40" weight="duotone" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Paste a Flyer, speak and event or type a message"
                                    className="w-full bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/40 text-sm focus:outline-none focus:border-white/30 transition-all"
                                />
                            </div>

                            {/* File Upload Area */}
                            <div
                                className={`
                                    relative rounded-2xl border-2 border-dashed transition-all
                                    ${dragActive ? 'border-blue-400 bg-blue-500/10' : 'border-white/20 bg-white/5'}
                                    backdrop-blur-sm py-6 px-4 md:py-8 md:px-6
                                `}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                <div className="flex flex-col items-center justify-center">
                                    {/* File Icon */}
                                    <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center mb-3">
                                        <ImageIcon size={24} className="text-white/60" />
                                    </div>

                                    {/* Text */}
                                    <p className="text-white/60 text-xs mb-1">
                                        Drag and drop your files here
                                    </p>
                                    <p className="text-white/40 text-[10px] mb-3">or</p>

                                    {/* Choose Files Button */}
                                    <button
                                        onClick={handleFileSelect}
                                        className="px-4 py-2 rounded-lg bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
                                    >
                                        📁 Choose your files
                                    </button>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        multiple
                                    />
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Fixed Bottom Input Bar */}
                    <div className="shrink-0 px-4 py-4 md:px-8 border-t border-white/10">
                        <div className="max-w-3xl mx-auto">
                            <div className="relative bg-black/80 backdrop-blur-md border border-white/20 rounded-2xl p-4">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                                        placeholder="How can I help you?"
                                        className="flex-1 bg-transparent text-white placeholder-white/40 text-sm focus:outline-none"
                                    />

                                    {/* Action Icons */}
                                    <div className="flex items-center gap-2">
                                        <button className="text-white/40 hover:text-white transition-colors">
                                            <LinkIcon size={20} />
                                        </button>
                                        <button className="text-white/40 hover:text-white transition-colors">
                                            <MicrophoneIcon size={20} />
                                        </button>
                                        <button className="text-white/40 hover:text-white transition-colors">
                                            <ImageIcon size={20} />
                                        </button>
                                        <button className="text-white/40 hover:text-white transition-colors">
                                            <DotsNineIcon size={20} />
                                        </button>

                                        {/* Divider */}
                                        <div className="w-px h-6 bg-white/20" />

                                        {/* Send Button */}
                                        <button
                                            onClick={handleSubmit}
                                            className="w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
                                        >
                                            <PaperPlaneTiltIcon size={16} className="text-white" weight="fill" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Tasks Modal */}
            {showTasksModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowTasksModal(false)}
                    />

                    {/* Modal Content */}
                    <div className="relative w-full max-w-2xl bg-gray-900/80 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-2xl">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setShowTasksModal(false)}
                                    className="text-white/70 hover:text-white transition-colors"
                                >
                                    <CaretLeftIcon size={24} weight="bold" />
                                </button>
                                <h2 className="text-xl font-semibold text-white">Upcoming Tasks</h2>
                            </div>
                            <button className="text-white/70 hover:text-white transition-colors">
                                <PlusIcon size={24} weight="bold" />
                            </button>
                        </div>

                        {/* Tasks List */}
                        <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
                            {tasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="flex items-center gap-4 px-4 py-4 bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-black/60 transition-all group"
                                >
                                    {/* Checkbox Icon */}
                                    <div className="shrink-0">
                                        <CheckSquareIcon size={32} className="text-white" weight="duotone" />
                                    </div>

                                    {/* Task Content */}
                                    <div className="flex-1">
                                        <h3 className="text-white font-medium text-base mb-1">
                                            {task.title}
                                        </h3>
                                        <div className="flex items-center gap-1.5 text-white/50 text-xs">
                                            <ClockIcon size={12} weight="bold" />
                                            <span>{task.timestamp}</span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            className="p-2 text-white/60 hover:text-white transition-colors"
                                            onClick={() => {
                                                // TODO: Backend - Add edit task functionality
                                                console.log("Edit task:", task.id);
                                            }}
                                        >
                                            <PencilSimpleIcon size={20} weight="bold" />
                                        </button>
                                        <button
                                            className="p-2 text-red-400/60 hover:text-red-400 transition-colors"
                                            onClick={() => {
                                                // TODO: Backend - Add delete task functionality
                                                setTasks(tasks.filter(t => t.id !== task.id));
                                            }}
                                        >
                                            <TrashIcon size={20} weight="bold" />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {tasks.length === 0 && (
                                <div className="text-center py-12">
                                    <p className="text-white/40 text-sm">No upcoming tasks</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* AI History Modal */}
            {showAIHistoryModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowAIHistoryModal(false)}
                    />

                    {/* Modal Content */}
                    <div className="relative w-full max-w-2xl bg-gray-900/80 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-2xl">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setShowAIHistoryModal(false)}
                                    className="text-white/70 hover:text-white transition-colors"
                                >
                                    <CaretLeftIcon size={24} weight="bold" />
                                </button>
                                <h2 className="text-xl font-semibold text-white">AI History</h2>
                            </div>
                            <button
                                onClick={() => {
                                    // TODO: Backend - Clear all AI history
                                    setAIHistory([]);
                                }}
                                className="text-white/70 hover:text-white transition-colors text-sm"
                            >
                                Clear All
                            </button>
                        </div>

                        {/* History List */}
                        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                            {aiHistory.map((item) => (
                                <div
                                    key={item.id}
                                    className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:bg-black/60 transition-all group"
                                >
                                    {/* Timestamp and Actions */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-1.5 text-white/50 text-xs">
                                            <ClockIcon size={12} weight="bold" />
                                            <span>{item.timestamp}</span>
                                        </div>
                                        <button
                                            className="p-1.5 text-red-400/60 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                                            onClick={() => {
                                                // TODO: Backend - Delete AI history item
                                                setAIHistory(aiHistory.filter(h => h.id !== item.id));
                                            }}
                                        >
                                            <TrashIcon size={16} weight="bold" />
                                        </button>
                                    </div>

                                    {/* User Query */}
                                    <div className="mb-3">
                                        <div className="flex items-start gap-2 mb-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                                            <p className="text-white/90 text-sm font-medium">You</p>
                                        </div>
                                        <p className="text-white/70 text-sm pl-3.5">{item.query}</p>
                                    </div>

                                    {/* AI Response */}
                                    <div>
                                        <div className="flex items-start gap-2 mb-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                                            <p className="text-white/90 text-sm font-medium">AI Assistant</p>
                                        </div>
                                        <p className="text-white/70 text-sm pl-3.5">{item.response}</p>
                                    </div>

                                    {/* Type Badge */}
                                    <div className="mt-3 flex gap-2">
                                        <span className={`
                                            px-2 py-1 rounded-md text-xs font-medium
                                            ${item.type === 'calendarIcon' ? 'bg-blue-500/20 text-blue-300' : ''}
                                            ${item.type === 'image' ? 'bg-purple-500/20 text-purple-300' : ''}
                                            ${item.type === 'reminder' ? 'bg-green-500/20 text-green-300' : ''}
                                        `}>
                                            {item.type === 'calendarIcon' && '📅 CalendarIcon'}
                                            {item.type === 'image' && '🖼️ Image'}
                                            {item.type === 'reminder' && '🔔 Reminder'}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            {aiHistory.length === 0 && (
                                <div className="text-center py-12">
                                    <ClockCounterClockwiseIcon size={48} className="text-white/20 mx-auto mb-3" weight="duotone" />
                                    <p className="text-white/40 text-sm">No AI conversation history</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
