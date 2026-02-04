"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import {
    Sparkle,
    Microphone,
    PaperPlaneTilt,
    Image as ImageIcon,
    Link as LinkIcon,
    Smiley,
    DotsNine,
    ListBullets,
    ClockCounterClockwise,
    CaretLeft,
    CaretRight,
    Plus,
    PencilSimple,
    Trash,
    CheckSquare,
    Clock,
    Calendar
} from "@phosphor-icons/react";

const categories = [
    { name: "Personal", color: "bg-red-500" },
    { name: "Social", color: "bg-pink-500" },
    { name: "Work", color: "bg-green-500" },
    { name: "Pending...", color: "bg-gray-500" },
];

// Helper function to get calendar days for a given month/year
function getCalendarDays(year: number, month: number) {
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
    const [showCalendarView, setShowCalendarView] = useState(false);
    const [calendarViewType, setCalendarViewType] = useState<'year' | 'month' | 'week' | 'day'>('month');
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
            response: "I've added 'Team Meeting' to your calendar for tomorrow at 2:00 PM.",
            timestamp: "2 hours ago",
            type: "calendar" as const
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

    // Calendar state
    const today = new Date();
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());

    // Calculate calendar days
    const calendarDays = useMemo(() =>
        getCalendarDays(currentYear, currentMonth),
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

    useEffect(() => {
        // Scroll down slightly on page load for natural centering
        window.scrollTo({ top: 80, behavior: 'smooth' });
    }, []);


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
        <div className="relative h-screen w-full overflow-hidden bg-black flex flex-col">
            {/* Background Glows - same as dashboard */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[15%] right-[20%] w-[600px] h-[600px] bg-blue-600/15 blur-[150px] rounded-full" />
                <div className="absolute bottom-[10%] left-[15%] w-[500px] h-[500px] bg-blue-500/10 blur-[130px] rounded-full" />
                <div className="absolute top-[40%] right-[50%] w-[400px] h-[400px] bg-cyan-500/8 blur-[120px] rounded-full" />
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex-1 flex overflow-hidden">
                {/* Left Sidebar - Hidden on mobile, visible on medium screens and up */}
                <div className="hidden md:block w-80 flex-shrink-0 px-6 py-8 overflow-y-auto">
                    {/* Tasks Section */}
                    <div className="mb-6">
                        <button
                            onClick={() => setShowTasksModal(true)}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all"
                        >
                            <ListBullets size={20} className="text-white" weight="bold" />
                            <span className="text-white text-sm font-medium">Tasks</span>
                        </button>
                    </div>

                    {/* AI History Section */}
                    <div className="mb-8">
                        <button
                            onClick={() => setShowAIHistoryModal(true)}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                        >
                            <ClockCounterClockwise size={20} className="text-white/70" />
                            <span className="text-white/70 text-sm font-medium">AI History</span>
                        </button>
                    </div>

                    {/* Calendar */}
                    <div className="mb-8">
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
                            {/* Month Header */}
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-white/70 text-xs font-medium">
                                    {MONTH_NAMES[currentMonth]} {currentYear}
                                </span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={previousMonth}
                                        className="text-white/50 hover:text-white transition-colors"
                                    >
                                        <CaretLeft size={16} weight="bold" />
                                    </button>
                                    <button
                                        onClick={nextMonth}
                                        className="text-white/50 hover:text-white transition-colors"
                                    >
                                        <CaretRight size={16} weight="bold" />
                                    </button>
                                </div>
                            </div>

                            {/* Calendar Grid */}
                            <div className="grid grid-cols-7 gap-1">
                                {/* Day Headers */}
                                {['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].map((day) => (
                                    <div key={day} className="text-center text-white/40 text-[10px] font-medium py-1">
                                        {day}
                                    </div>
                                ))}

                                {/* Calendar Days */}
                                {calendarDays.map((day, index) => {
                                    const todayHighlight = isToday(day);

                                    return (
                                        <div
                                            key={index}
                                            className={`
                                                aspect-square flex items-center justify-center text-xs rounded-lg cursor-pointer transition-all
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
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <DotsNine size={16} className="text-white" weight="bold" />
                                <span className="text-white text-sm font-semibold">Categories</span>
                            </div>
                            <button className="text-white/70 hover:text-white transition-colors">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-2">
                            {categories.map((category) => (
                                <div key={category.name} className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${category.color}`} />
                                    <span className="text-white/70 text-xs">{category.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Calendar View Button */}
                    <div className="mt-6">
                        <button
                            onClick={() => setShowCalendarView(true)}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 transition-all text-blue-300 hover:text-blue-200"
                        >
                            <Calendar size={20} weight="bold" />
                            <span className="text-sm font-medium">Calendar View</span>
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 md:px-8 md:py-12">
                    {/* Input Container */}
                    <div className="w-full max-w-3xl">
                        {/* Top Input with Icon */}
                        <div className="relative mb-8">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
                                <Sparkle size={20} className="text-white/40" weight="duotone" />
                            </div>
                            <input
                                type="text"
                                placeholder="Paste a Flyer, speak and event or type a message"
                                className="w-full bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-white/40 text-sm focus:outline-none focus:border-white/30 transition-all"
                            />
                        </div>

                        {/* File Upload Area */}
                        <div
                            className={`
                                relative rounded-3xl border-2 border-dashed transition-all
                                ${dragActive ? 'border-blue-400 bg-blue-500/10' : 'border-white/20 bg-white/5'}
                                backdrop-blur-sm py-12 px-4 md:py-24 md:px-8 mb-8
                            `}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <div className="flex flex-col items-center justify-center">
                                {/* File Icon */}
                                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center mb-6">
                                    <ImageIcon size={32} className="text-white/60" />
                                </div>

                                {/* Text */}
                                <p className="text-white/60 text-sm mb-2">
                                    Drag and drop your files here
                                </p>
                                <p className="text-white/40 text-xs mb-6">or</p>

                                {/* Choose Files Button */}
                                <button
                                    onClick={handleFileSelect}
                                    className="px-6 py-2.5 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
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

                        {/* Bottom Input Bar */}
                        <div className="relative bg-black/60 backdrop-blur-md border border-white/20 rounded-2xl p-4">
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
                                        <Microphone size={20} />
                                    </button>
                                    <button className="text-white/40 hover:text-white transition-colors">
                                        <ImageIcon size={20} />
                                    </button>
                                    <button className="text-white/40 hover:text-white transition-colors">
                                        <DotsNine size={20} />
                                    </button>

                                    {/* Divider */}
                                    <div className="w-px h-6 bg-white/20" />

                                    {/* Send Button */}
                                    <button
                                        onClick={handleSubmit}
                                        className="w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
                                    >
                                        <PaperPlaneTilt size={16} className="text-white" weight="fill" />
                                    </button>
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
                                    <CaretLeft size={24} weight="bold" />
                                </button>
                                <h2 className="text-xl font-semibold text-white">Upcoming Tasks</h2>
                            </div>
                            <button className="text-white/70 hover:text-white transition-colors">
                                <Plus size={24} weight="bold" />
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
                                    <div className="flex-shrink-0">
                                        <CheckSquare size={32} className="text-white" weight="duotone" />
                                    </div>

                                    {/* Task Content */}
                                    <div className="flex-1">
                                        <h3 className="text-white font-medium text-base mb-1">
                                            {task.title}
                                        </h3>
                                        <div className="flex items-center gap-1.5 text-white/50 text-xs">
                                            <Clock size={12} weight="bold" />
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
                                            <PencilSimple size={20} weight="bold" />
                                        </button>
                                        <button
                                            className="p-2 text-red-400/60 hover:text-red-400 transition-colors"
                                            onClick={() => {
                                                // TODO: Backend - Add delete task functionality
                                                setTasks(tasks.filter(t => t.id !== task.id));
                                            }}
                                        >
                                            <Trash size={20} weight="bold" />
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
                                    <CaretLeft size={24} weight="bold" />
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
                                            <Clock size={12} weight="bold" />
                                            <span>{item.timestamp}</span>
                                        </div>
                                        <button
                                            className="p-1.5 text-red-400/60 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                                            onClick={() => {
                                                // TODO: Backend - Delete AI history item
                                                setAIHistory(aiHistory.filter(h => h.id !== item.id));
                                            }}
                                        >
                                            <Trash size={16} weight="bold" />
                                        </button>
                                    </div>

                                    {/* User Query */}
                                    <div className="mb-3">
                                        <div className="flex items-start gap-2 mb-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                                            <p className="text-white/90 text-sm font-medium">You</p>
                                        </div>
                                        <p className="text-white/70 text-sm pl-3.5">{item.query}</p>
                                    </div>

                                    {/* AI Response */}
                                    <div>
                                        <div className="flex items-start gap-2 mb-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                                            <p className="text-white/90 text-sm font-medium">AI Assistant</p>
                                        </div>
                                        <p className="text-white/70 text-sm pl-3.5">{item.response}</p>
                                    </div>

                                    {/* Type Badge */}
                                    <div className="mt-3 flex gap-2">
                                        <span className={`
                                            px-2 py-1 rounded-md text-xs font-medium
                                            ${item.type === 'calendar' ? 'bg-blue-500/20 text-blue-300' : ''}
                                            ${item.type === 'image' ? 'bg-purple-500/20 text-purple-300' : ''}
                                            ${item.type === 'reminder' ? 'bg-green-500/20 text-green-300' : ''}
                                        `}>
                                            {item.type === 'calendar' && '📅 Calendar'}
                                            {item.type === 'image' && '🖼️ Image'}
                                            {item.type === 'reminder' && '🔔 Reminder'}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            {aiHistory.length === 0 && (
                                <div className="text-center py-12">
                                    <ClockCounterClockwise size={48} className="text-white/20 mx-auto mb-3" weight="duotone" />
                                    <p className="text-white/40 text-sm">No AI conversation history</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Calendar View Modal */}
            {showCalendarView && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowCalendarView(false)}
                    />

                    {/* Modal Content */}
                    <div className="relative w-full max-w-6xl h-[90vh] bg-gray-900/90 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/10 flex-shrink-0">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setShowCalendarView(false)}
                                    className="text-white/70 hover:text-white transition-colors"
                                >
                                    <CaretLeft size={24} weight="bold" />
                                </button>
                                <h2 className="text-xl font-semibold text-white">
                                    {calendarViewType === 'year' && 'Year View'}
                                    {calendarViewType === 'month' && 'Month View'}
                                    {calendarViewType === 'week' && 'Week View'}
                                    {calendarViewType === 'day' && 'Day View'}
                                </h2>
                            </div>

                            {/* View Type Tabs */}
                            <div className="flex gap-2 bg-black/40 p-1 rounded-lg">
                                <button
                                    onClick={() => setCalendarViewType('year')}
                                    className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${calendarViewType === 'year'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                        }`}
                                >
                                    Year
                                </button>
                                <button
                                    onClick={() => setCalendarViewType('month')}
                                    className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${calendarViewType === 'month'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                        }`}
                                >
                                    Month
                                </button>
                                <button
                                    onClick={() => setCalendarViewType('week')}
                                    className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${calendarViewType === 'week'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                        }`}
                                >
                                    Week
                                </button>
                                <button
                                    onClick={() => setCalendarViewType('day')}
                                    className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${calendarViewType === 'day'
                                            ? 'bg-blue-500 text-white'
                                            : 'text-white/60 hover:text-white'
                                        }`}
                                >
                                    Day
                                </button>
                            </div>
                        </div>

                        {/* Calendar Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {/* Year View */}
                            {calendarViewType === 'year' && (
                                <div className="grid grid-cols-3 gap-4">
                                    {Array.from({ length: 12 }).map((_, monthIndex) => (
                                        <div key={monthIndex} className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-xl p-3">
                                            <h3 className="text-white text-sm font-semibold mb-2">
                                                {MONTH_NAMES[monthIndex]}
                                            </h3>
                                            <div className="grid grid-cols-7 gap-1">
                                                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                                                    <div key={i} className="text-center text-white/40 text-[10px] font-medium">
                                                        {day}
                                                    </div>
                                                ))}
                                                {getCalendarDays(currentYear, monthIndex).map((day, i) => (
                                                    <div
                                                        key={i}
                                                        className={`
                                                            aspect-square flex items-center justify-center text-[10px] rounded
                                                            ${!day ? 'invisible' : ''}
                                                            ${isToday(day) && monthIndex === today.getMonth() ? 'bg-blue-500 text-white font-semibold' : 'text-white/70 hover:bg-white/10 cursor-pointer'}
                                                        `}
                                                    >
                                                        {day}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                    {/* TODO: Backend - Fetch events for the entire year */}
                                </div>
                            )}

                            {/* Month View */}
                            {calendarViewType === 'month' && (
                                <div className="max-w-4xl mx-auto">
                                    <div className="flex items-center justify-center gap-4 mb-6">
                                        <button onClick={previousMonth} className="text-white/70 hover:text-white transition-colors">
                                            <CaretLeft size={24} weight="bold" />
                                        </button>
                                        <h3 className="text-2xl font-semibold text-white">
                                            {MONTH_NAMES[currentMonth]} {currentYear}
                                        </h3>
                                        <button onClick={nextMonth} className="text-white/70 hover:text-white transition-colors">
                                            <CaretRight size={24} weight="bold" />
                                        </button>
                                    </div>
                                    <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                                        <div className="grid grid-cols-7 gap-4 mb-4">
                                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                                                <div key={day} className="text-center text-white/60 text-sm font-semibold">
                                                    {day}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="grid grid-cols-7 gap-4">
                                            {calendarDays.map((day, index) => (
                                                <div
                                                    key={index}
                                                    className={`
                                                        aspect-square flex items-center justify-center text-lg rounded-xl cursor-pointer transition-all
                                                        ${!day ? 'invisible' : ''}
                                                        ${isToday(day) ? 'bg-blue-500 text-white font-bold ring-2 ring-blue-400' : 'text-white/80 hover:bg-white/10'}
                                                    `}
                                                >
                                                    {day}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    {/* TODO: Backend - Fetch events for the selected month */}
                                </div>
                            )}

                            {/* Week View */}
                            {calendarViewType === 'week' && (
                                <div>
                                    <div className="flex items-center justify-center gap-4 mb-6">
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretLeft size={24} weight="bold" />
                                        </button>
                                        <h3 className="text-xl font-semibold text-white">Week 2 - February {currentYear}</h3>
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretRight size={24} weight="bold" />
                                        </button>
                                    </div>
                                    <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
                                        {/* Week Header */}
                                        <div className="grid grid-cols-8 border-b border-white/10">
                                            <div className="p-3 text-white/40 text-xs font-semibold">GMT +1</div>
                                            {['4 Sun', '5 Mon', '6 Tue', '7 Wed', '8 Thu', '9 Fri', '10 Sat'].map((day, i) => (
                                                <div key={i} className={`p-3 text-center ${i === 1 ? 'bg-blue-500/20' : ''}`}>
                                                    <span className={`text-sm font-semibold ${i === 1 ? 'text-blue-300' : 'text-white/80'}`}>
                                                        {day}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        {/* Time Slots */}
                                        <div className="max-h-96 overflow-y-auto">
                                            {Array.from({ length: 24 }).map((_, hour) => (
                                                <div key={hour} className="grid grid-cols-8 border-b border-white/5 hover:bg-white/5 transition-colors">
                                                    <div className="p-2 text-white/40 text-xs text-right pr-3">
                                                        {String(hour).padStart(2, '0')}:00
                                                    </div>
                                                    {Array.from({ length: 7 }).map((_, day) => (
                                                        <div key={day} className="p-2 border-l border-white/5 min-h-12">
                                                            {/* Mock event at 9am on Tuesday */}
                                                            {hour === 9 && day === 2 && (
                                                                <div className="bg-yellow-500/80 text-black text-xs p-1 rounded font-medium">
                                                                    Meeting
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    {/* TODO: Backend - Fetch events for the selected week */}
                                </div>
                            )}

                            {/* Day View */}
                            {calendarViewType === 'day' && (
                                <div className="max-w-3xl mx-auto">
                                    <div className="flex items-center justify-center gap-4 mb-6">
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretLeft size={24} weight="bold" />
                                        </button>
                                        <h3 className="text-xl font-semibold text-white">
                                            Saturday, January 9
                                        </h3>
                                        <button className="text-white/70 hover:text-white transition-colors">
                                            <CaretRight size={24} weight="bold" />
                                        </button>
                                    </div>
                                    <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
                                        <div className="grid grid-cols-12 border-b border-white/10 p-3">
                                            <div className="col-span-2 text-white/40 text-xs font-semibold">GMT +1</div>
                                            <div className="col-span-10 text-white text-sm font-semibold">
                                                9 - Saturday
                                            </div>
                                        </div>
                                        <div className="max-h-[500px] overflow-y-auto">
                                            {Array.from({ length: 24 }).map((_, hour) => (
                                                <div key={hour} className="grid grid-cols-12 border-b border-white/5 hover:bg-white/5 transition-colors">
                                                    <div className="col-span-2 p-3 text-white/40 text-xs text-right pr-4">
                                                        {String(hour).padStart(2, '0')}:00
                                                    </div>
                                                    <div className="col-span-10 p-3 border-l border-white/5 min-h-16">
                                                        {/* Mock event at 9am */}
                                                        {hour === 9 && (
                                                            <div className="bg-yellow-500 text-black p-3 rounded-lg font-medium">
                                                                HIIT Networking Event
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    {/* TODO: Backend - Fetch events for the selected day */}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
