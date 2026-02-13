"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import {
  ArrowCounterClockwiseIcon,
  CalendarIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckSquareIcon,
  ClockCounterClockwiseIcon,
  ClockIcon,
  DotsNineIcon,
  ImageIcon,
  LinkIcon,
  ListBulletsIcon,
  MapPinIcon,
  MicrophoneIcon,
  PaperPlaneTiltIcon,
  PencilSimpleIcon,
  PlusIcon,
  SparkleIcon,
  StopCircleIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { eventSchema } from "../api/event-data/schema";

const categories = [
  {
    name: "Personal",
    color: "bg-red-500",
    keywords:
      /doctor|gym|personal|dentist|appointment|errand|home|yoga|shopping|family|vacation|health/i,
  },
  {
    name: "Social",
    color: "bg-pink-500",
    keywords:
      /party|dinner|meetup|social|birthday|celebration|lunch|hangout|drinks|friend|concert|event/i,
  },
  {
    name: "Work",
    color: "bg-green-500",
    keywords:
      /meeting|work|standup|review|presentation|deadline|sprint|project|office|client|team|conference|call/i,
  },
  { name: "Other", color: "bg-gray-500", keywords: null },
];

// Shared event type
type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  location: string;
  description: string;
  color: string;
  googleCalendarLink?: string;
};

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
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1024;
        const MAX_HEIGHT = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function InputClient(_props: { session: Session }) {
  const [inputMessage, setInputMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showTasksModal, setShowTasksModal] = useState(false);
  const [showAIHistoryModal, setShowAIHistoryModal] = useState(false);
  const [showCalendarIconView, setShowCalendarIconView] = useState(false);
  const [calendarIconViewType, setCalendarIconViewType] = useState<
    "year" | "month" | "week" | "day"
  >("month");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleStatus, setScheduleStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  // Event popup state — shows ALL events for a clicked date
  const [selectedDateEvents, setSelectedDateEvents] = useState<CalendarEvent[]>(
    [],
  );
  const [selectedDateLabel, setSelectedDateLabel] = useState("");
  const [showDateEventsModal, setShowDateEventsModal] = useState(false);

  // Single-event detail drill-down from the date popup
  const [selectedEventDetail, setSelectedEventDetail] =
    useState<CalendarEvent | null>(null);

  // Loading states for delete / edit
  const [isDeletingEvent, setIsDeletingEvent] = useState<string | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);

  // Task CRUD states
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [isDeletingTask, setIsDeletingTask] = useState<string | null>(null);
  const [isTogglingTask, setIsTogglingTask] = useState<string | null>(null);
  const [showNewTaskInput, setShowNewTaskInput] = useState(false);

  // Day view date for navigation
  const [dayViewDate, setDayViewDate] = useState(new Date());
  // Week view start date
  const [weekViewStart, setWeekViewStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + 1); // Monday
    return d;
  });

  const { submit, object, isLoading, error, stop } = useObject({
    api: "/api/event-data",
    schema: eventSchema,
  });

  // Track the last query for AI history saving
  const [lastQuery, setLastQuery] = useState("");

  // Tasks state
  const [tasks, setTasks] = useState<
    Array<{
      id: string;
      title: string;
      completed: boolean;
      createdAt: Date;
    }>
  >([]);

  // AI History state
  const [aiHistory, setAIHistory] = useState<
    Array<{
      id: string;
      query: string;
      response: string;
      type: string;
      createdAt: Date;
    }>
  >([]);

  // Fetch tasks from API
  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch("/api/tasks");
      const data = await response.json();
      if (data.success && Array.isArray(data.tasks)) {
        setTasks(
          data.tasks.map(
            (t: {
              id: string;
              title: string;
              completed: boolean;
              createdAt: string;
            }) => ({
              ...t,
              createdAt: new Date(t.createdAt),
            }),
          ),
        );
      } else {
        setTasks([]);
      }
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setTasks([]);
    }
  }, []);

  // Fetch AI history from API
  const fetchAIHistory = useCallback(async () => {
    try {
      const response = await fetch("/api/ai-history");
      const data = await response.json();
      if (data.success && Array.isArray(data.history)) {
        setAIHistory(
          data.history.map(
            (h: {
              id: string;
              query: string;
              response: string;
              type: string;
              createdAt: string;
            }) => ({
              ...h,
              createdAt: new Date(h.createdAt),
            }),
          ),
        );
      } else {
        setAIHistory([]);
      }
    } catch (err) {
      console.error("Error fetching AI history:", err);
      setAIHistory([]);
    }
  }, []);

  // CalendarIcon state
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);

  // Category filter state
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Reopened AI history conversation
  const [reopenedHistory, setReopenedHistory] = useState<{
    id: string;
    query: string;
    response: string;
    type: string;
  } | null>(null);

  // Toast notification
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Calculate calendarIcon days
  const calendarIconDays = useMemo(
    () => getCalendarIconDays(currentYear, currentMonth),
    [currentYear, currentMonth],
  );

  // Fetch calendar events from API
  const fetchCalendarEvents = useCallback(async () => {
    try {
      const response = await fetch("/api/get-events");
      const data = await response.json();
      if (data.success && Array.isArray(data.events)) {
        setCalendarEvents(data.events);
      } else {
        setCalendarEvents([]);
      }
    } catch (err) {
      console.error("Error fetching calendar events:", err);
    }
  }, []);

  // Refresh all data (used after scheduling to sync UI)
  const refreshAllData = useCallback(async () => {
    await Promise.all([fetchTasks(), fetchAIHistory(), fetchCalendarEvents()]);
  }, [fetchTasks, fetchAIHistory, fetchCalendarEvents]);

  // Initial data load
  useEffect(() => {
    setIsDataLoading(true);
    Promise.all([
      fetchTasks(),
      fetchAIHistory(),
      fetchCalendarEvents(),
    ]).finally(() => setIsDataLoading(false));
  }, [fetchTasks, fetchAIHistory, fetchCalendarEvents]);

  // Category detection for events
  const getCategoryForEvent = useCallback(
    (event: { title: string; description: string }): string => {
      const text = `${event.title} ${event.description}`.toLowerCase();
      for (const cat of categories) {
        if (cat.keywords && cat.keywords.test(text)) return cat.name;
      }
      return "Other";
    },
    [],
  );

  // Filtered events based on selected category
  const filteredCalendarEvents = useMemo(() => {
    if (!selectedCategory) return calendarEvents;
    return calendarEvents.filter(
      (event) => getCategoryForEvent(event) === selectedCategory,
    );
  }, [selectedCategory, calendarEvents, getCategoryForEvent]);

  // Category event counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      counts[cat.name] = calendarEvents.filter(
        (e) => getCategoryForEvent(e) === cat.name,
      ).length;
    }
    return counts;
  }, [calendarEvents, getCategoryForEvent]);

  // Toast auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Helper function to check if a date has events
  const getEventsForDate = (day: number) => {
    if (!day) return [];

    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    return filteredCalendarEvents.filter((event) => {
      const eventDate = event.start.split("T")[0];
      return eventDate === dateStr;
    });
  };

  // Helper function to get events for a specific date and hour
  const getEventsForHour = (dateStr: string, hour: number) => {
    return filteredCalendarEvents.filter((event) => {
      const eventDate = event.start.split("T")[0];
      const eventTime = event.start.split("T")[1];
      if (!eventTime) return false;

      const eventHour = parseInt(eventTime.split(":")[0], 10);
      return eventDate === dateStr && eventHour === hour;
    });
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [object]);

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

  // Back to Today - resets all calendar views
  const goToToday = () => {
    const now = new Date();
    setCurrentMonth(now.getMonth());
    setCurrentYear(now.getFullYear());
    setDayViewDate(now);
    const mon = new Date(now);
    mon.setDate(mon.getDate() - mon.getDay() + 1);
    setWeekViewStart(mon);
  };

  // Day view navigation
  const previousDay = () => {
    setDayViewDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 1);
      return d;
    });
  };
  const nextDay = () => {
    setDayViewDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 1);
      return d;
    });
  };

  // Week view navigation
  const previousWeek = () => {
    setWeekViewStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
  };
  const nextWeek = () => {
    setWeekViewStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
  };

  // Year view navigation
  const previousYear = () => setCurrentYear((y) => y - 1);
  const nextYear = () => setCurrentYear((y) => y + 1);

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

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        setSelectedFile(file);
      } else {
        // Optional: Error handling for non-image files
        console.error("Please upload an image file");
      }
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if ((!inputMessage.trim() && !selectedFile) || isLoading) return;

    let base64Image = null;
    if (selectedFile) {
      try {
        base64Image = await compressImage(selectedFile);
      } catch (error) {
        console.error("Error compressing image:", error);
        return;
      }
    }

    console.log("Submitting message:", inputMessage, "Image:", !!base64Image);

    submit({
      data: inputMessage,
      image: base64Image,
    });

    setLastQuery(inputMessage);
    setInputMessage("");
    setSelectedFile(null);
  };

  const handleVoiceInput = () => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).SpeechRecognition ||
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = "en-US";
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage((prev) => prev + (prev ? " " : "") + transcript);
      };

      recognition.start();
    } else {
      alert("Speech recognition is not supported in this browser.");
    }
  };

  const handleLinkInput = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.startsWith("http")) {
        setInputMessage((prev) => prev + (prev ? " " : "") + text);
      } else {
        const url = prompt("Enter a URL:");
        if (url) setInputMessage((prev) => prev + (prev ? " " : "") + url);
      }
    } catch {
      const url = prompt("Enter a URL:");
      if (url) setInputMessage((prev) => prev + (prev ? " " : "") + url);
    }
  };

  const handleScheduleEvent = async () => {
    if (!object?.event) return;

    setIsScheduling(true);
    setScheduleStatus({ type: null, message: "" });

    try {
      const response = await fetch("/api/schedule-event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event: object.event,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to schedule event");
      }

      // Open Google Calendar link in new tab
      if (data.calendarLink) {
        window.open(data.calendarLink, "_blank");
      }

      setScheduleStatus({
        type: "success",
        message: "Opening Google Calendar... Click 'Save' to add the event! 🎉",
      });

      // Refresh all data to reflect the new event in tasks, history, and calendar
      await refreshAllData();

      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setScheduleStatus({ type: null, message: "" });
      }, 5000);
    } catch (error) {
      console.error("Error scheduling event:", error);
      setScheduleStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to schedule event. Please try again.",
      });
    } finally {
      setIsScheduling(false);
    }
  };

  // --- Task CRUD handlers ---
  const handleCreateTask = async () => {
    if (!newTaskTitle.trim() || isCreatingTask) return;
    setIsCreatingTask(true);
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTaskTitle.trim() }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Failed to create task");
      if (data.success && data.task) {
        setTasks((prev) => [
          { ...data.task, createdAt: new Date(data.task.createdAt) },
          ...prev,
        ]);
        setToast({ message: "Task created!", type: "success" });
      }
      setNewTaskTitle("");
      setShowNewTaskInput(false);
    } catch (err) {
      console.error("Error creating task:", err);
      setToast({
        message: err instanceof Error ? err.message : "Failed to create task",
        type: "error",
      });
    } finally {
      setIsCreatingTask(false);
    }
  };

  const handleToggleTask = async (taskId: string, completed: boolean) => {
    if (isTogglingTask) return;
    setIsTogglingTask(taskId);
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !completed } : t)),
    );
    try {
      const response = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId, completed: !completed }),
      });
      const data = await response.json();
      if (!response.ok) {
        // Revert on failure
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, completed } : t)),
        );
        throw new Error(data.message || "Failed to update task");
      }
    } catch (err) {
      console.error("Error toggling task:", err);
      setToast({ message: "Failed to update task", type: "error" });
    } finally {
      setIsTogglingTask(null);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (isDeletingTask) return;
    setIsDeletingTask(taskId);
    try {
      const response = await fetch(`/api/tasks?id=${taskId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Failed to delete task");
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setToast({ message: "Task deleted", type: "success" });
    } catch (err) {
      console.error("Error deleting task:", err);
      setToast({
        message: err instanceof Error ? err.message : "Failed to delete task",
        type: "error",
      });
    } finally {
      setIsDeletingTask(null);
    }
  };

  // --- AI History save helper ---
  const saveAIHistory = useCallback(
    async (query: string, response: string, type: string = "calendar") => {
      try {
        await fetch("/api/ai-history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, response, type }),
        });
        // Refresh AI history list
        await fetchAIHistory();
      } catch (err) {
        console.error("Error saving AI history:", err);
      }
    },
    [fetchAIHistory],
  );

  // Save AI history when a response completes
  const prevLoadingRef = useRef(false);
  useEffect(() => {
    // Detect transition from loading -> not loading (response complete)
    if (prevLoadingRef.current && !isLoading && object?.event && lastQuery) {
      const eventName = object.event.name || "Unknown event";
      const eventDate = object.event.date || "";
      const responseText = `Event: ${eventName}${eventDate ? ` on ${eventDate}` : ""}`;
      saveAIHistory(lastQuery, responseText, "calendar");
      setLastQuery("");
    }
    prevLoadingRef.current = isLoading;
  }, [isLoading, object, lastQuery, saveAIHistory]);

  // --- AI History delete handler ---
  const handleDeleteAIHistory = async (historyId: string) => {
    try {
      const response = await fetch(`/api/ai-history?id=${historyId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Failed to delete history");
      setAIHistory((prev) => prev.filter((h) => h.id !== historyId));
      setToast({ message: "History entry deleted", type: "success" });
    } catch (err) {
      console.error("Error deleting AI history:", err);
      setToast({ message: "Failed to delete history entry", type: "error" });
    }
  };

  // --- AI History reopen handler ---
  const handleReopenHistory = (item: {
    id: string;
    query: string;
    response: string;
    type: string;
  }) => {
    setReopenedHistory(item);
    setShowAIHistoryModal(false);
  };

  // --- Re-run a historical query ---
  const handleRerunHistory = () => {
    if (!reopenedHistory) return;
    setInputMessage(reopenedHistory.query);
    setReopenedHistory(null);
  };

  const handleClearAllAIHistory = async () => {
    try {
      const response = await fetch("/api/ai-history", { method: "DELETE" });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Failed to clear history");
      setAIHistory([]);
      setToast({ message: "All history cleared", type: "success" });
    } catch (err) {
      console.error("Error clearing AI history:", err);
      setToast({ message: "Failed to clear history", type: "error" });
    }
  };

  // Handle editing an event via AI - pre-fills the input with event context
  const handleEditWithAI = (event: CalendarEvent) => {
    const eventDate = event.start.split("T")[0];
    const eventTime = event.start.includes("T")
      ? event.start.split("T")[1]?.substring(0, 5)
      : "";
    const prompt = `Update event "${event.title}" on ${eventDate}${eventTime ? ` at ${eventTime}` : ""}. Change `;
    setInputMessage(prompt);
    setSelectedEventDetail(null);
    setShowDateEventsModal(false);
    if (showCalendarIconView) setShowCalendarIconView(false);
  };

  // Open the date-events popup for a specific day (shows ALL events)
  const handleOpenDateEvents = (day: number) => {
    const dayEvents = getEventsForDate(day);
    if (dayEvents.length === 0) return;
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const label = new Date(dateStr + "T00:00:00").toLocaleDateString(
      undefined,
      {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      },
    );
    setSelectedDateEvents(dayEvents);
    setSelectedDateLabel(label);
    setSelectedEventDetail(null);
    setShowDateEventsModal(true);
  };

  // Delete an event via API and update UI instantly
  const handleDeleteEvent = async (eventId: string) => {
    if (isDeletingEvent) return;
    setIsDeletingEvent(eventId);
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Failed to delete event");

      // Remove from local state instantly
      setCalendarEvents((prev) => prev.filter((e) => e.id !== eventId));
      setSelectedDateEvents((prev) => prev.filter((e) => e.id !== eventId));

      // If we deleted the event that was showing in detail view, close it
      if (selectedEventDetail?.id === eventId) setSelectedEventDetail(null);

      // Close the popup if no events remain for this date
      setSelectedDateEvents((prev) => {
        if (prev.length === 0) setShowDateEventsModal(false);
        return prev;
      });
      setToast({
        message:
          "Event deleted from Glance. If saved to Google Calendar, remove it there too.",
        type: "success",
      });
    } catch (err) {
      console.error("Error deleting event:", err);
      setToast({
        message: err instanceof Error ? err.message : "Failed to delete event",
        type: "error",
      });
    } finally {
      setIsDeletingEvent(null);
    }
  };

  // Load event data into the AI input for editing (PUT update)
  const handleEditEvent = (event: CalendarEvent) => {
    handleEditWithAI(event);
  };

  return (
    <div className="relative w-full h-screen bg-black flex flex-col overflow-hidden">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-70 px-5 py-3 rounded-xl border backdrop-blur-md shadow-2xl transition-all max-w-sm ${
            toast.type === "success"
              ? "bg-green-500/15 border-green-500/30 text-green-300"
              : toast.type === "error"
                ? "bg-red-500/15 border-red-500/30 text-red-300"
                : "bg-blue-500/15 border-blue-500/30 text-blue-300"
          }`}
        >
          <div className="flex items-center gap-3">
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            <button
              onClick={() => setToast(null)}
              className="text-white/50 hover:text-white transition-colors shrink-0"
            >
              <XIcon size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Background Glows - same as dashboard */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[15%] right-[20%] w-150 h-150 bg-blue-600/15 blur-[150px] rounded-full" />
        <div className="absolute bottom-[10%] left-[15%] w-125 h-125 bg-blue-500/10 blur-[130px] rounded-full" />
        <div className="absolute top-[40%] right-[50%] w-100 h-100 bg-cyan-500/8 blur-[120px] rounded-full" />
      </div>

      {/* Main Content */}
      {isDataLoading ? (
        <div className="relative z-10 flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl space-y-4">
            {/* Animated header skeleton */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-white/10 rounded-xl animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-6 bg-white/10 rounded-lg w-48 animate-pulse" />
                <div className="h-4 bg-white/10 rounded-lg w-32 animate-pulse" />
              </div>
            </div>

            {/* Card skeletons */}
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 space-y-3 animate-pulse"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="h-5 bg-white/10 rounded-lg w-3/4" />
                <div className="h-4 bg-white/10 rounded-lg w-full" />
                <div className="h-4 bg-white/10 rounded-lg w-5/6" />
              </div>
            ))}

            {/* Loading text */}
            <div className="flex flex-col items-center gap-3 mt-8">
              <div className="w-8 h-8 border-2 border-white/20 border-t-blue-500 rounded-full animate-spin" />
              <p className="text-white/50 text-sm font-medium">
                Loading your workspace...
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 flex overflow-y-auto min-h-0 h-full py-4 mt-20">
          {/* Left Sidebar - Dynamic width based on calendarIcon view */}
          {!showCalendarIconView ? (
            <div className="hidden md:flex w-85 lg:w-80 shrink-0 px-3 lg:px-4 flex-col overflow-y-auto min-h-0">
              {/* Sticky Footer: Calendar View Button */}
              <div className="mb-3">
                <button
                  onClick={() => setShowCalendarIconView(true)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 transition-all text-blue-300 hover:text-blue-200 shadow-xl shadow-blue-500/5 group"
                >
                  <CalendarIcon
                    size={16}
                    weight="bold"
                    className="group-hover:scale-110 transition-transform"
                  />
                  <span className="text-xs font-medium">Calendar View</span>
                </button>
              </div>
              {/* Tasks Section */}
              <div className="mb-3">
                <button
                  onClick={() => setShowTasksModal(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all"
                >
                  <ListBulletsIcon
                    size={16}
                    className="text-white"
                    weight="bold"
                  />
                  <span className="text-white text-xs font-medium">Tasks</span>
                </button>
              </div>

              {/* AI History Section */}
              <div className="mb-4">
                <button
                  onClick={() => setShowAIHistoryModal(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-all"
                >
                  <ClockCounterClockwiseIcon
                    size={16}
                    className="text-white/70"
                  />
                  <span className="text-white/70 text-xs font-medium">
                    AI History
                  </span>
                </button>
              </div>

              {/* CalendarIcon */}
              <div className="mb-4">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 lg:p-4">
                  {/* Month Header */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/70 text-[11px] lg:text-xs font-medium">
                      {MONTH_NAMES[currentMonth]} {currentYear}
                    </span>
                    <div className="flex gap-1 items-center">
                      <button
                        onClick={goToToday}
                        className="text-blue-400/70 hover:text-blue-400 transition-colors mr-1"
                        title="Back to Today"
                      >
                        <ArrowCounterClockwiseIcon size={12} weight="bold" />
                      </button>
                      <button
                        onClick={previousMonth}
                        className="text-white/50 hover:text-white transition-colors p-0.5"
                      >
                        <CaretLeftIcon size={13} weight="bold" />
                      </button>
                      <button
                        onClick={nextMonth}
                        className="text-white/50 hover:text-white transition-colors p-0.5"
                      >
                        <CaretRightIcon size={13} weight="bold" />
                      </button>
                    </div>
                  </div>

                  {/* CalendarIcon Grid */}
                  <div className="grid grid-cols-7 gap-0.5 lg:gap-1">
                    {/* Day Headers */}
                    {["SU", "MO", "TU", "WE", "TH", "FR", "SA"].map((day) => (
                      <div
                        key={day}
                        className="text-center text-white/40 text-[9px] lg:text-[10px] font-medium py-0.5"
                      >
                        {day}
                      </div>
                    ))}

                    {/* CalendarIcon Days */}
                    {calendarIconDays.map((day, index) => {
                      const todayHighlight = isToday(day);
                      const dayEvents = day ? getEventsForDate(day) : [];
                      const hasEvents = dayEvents.length > 0;

                      return (
                        <div
                          key={index}
                          className={`
                                                    aspect-square flex flex-col items-center justify-center text-[10px] lg:text-[11px] rounded-md cursor-pointer transition-all relative flex-1
                                                    ${!day ? "invisible" : ""}
                                                    ${todayHighlight ? "bg-blue-500 text-white font-semibold" : ""}
                                                    ${day && !todayHighlight ? "text-white/70 hover:bg-white/10" : ""}
                                                `}
                          title={
                            hasEvents ? `${dayEvents.length} event(s)` : ""
                          }
                          onClick={() => {
                            if (hasEvents && day) handleOpenDateEvents(day);
                          }}
                        >
                          {day}
                          {hasEvents && (
                            <div className="absolute bottom-0.5 lg:bottom-1 flex gap-0.5">
                              {dayEvents.slice(0, 3).map((_, i) => (
                                <div
                                  key={i}
                                  className={`w-1 h-1 rounded-full ${
                                    todayHighlight ? "bg-white" : "bg-blue-400"
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-2 mb-2">
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <div className="flex items-center gap-1">
                    <DotsNineIcon
                      size={12}
                      className="text-white/80"
                      weight="bold"
                    />
                    <span className="text-white text-[10px] font-semibold uppercase tracking-wider">
                      Categories
                    </span>
                  </div>
                  {selectedCategory && (
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="text-blue-400/70 hover:text-blue-400 text-[8px] font-medium transition-colors"
                    >
                      Show All
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-0.5">
                  {categories.map((category) => {
                    const count = categoryCounts[category.name] || 0;
                    const isActive = selectedCategory === category.name;
                    return (
                      <button
                        key={category.name}
                        onClick={() =>
                          setSelectedCategory(isActive ? null : category.name)
                        }
                        className={`w-full flex items-center gap-1.5 px-1.5 py-0.5 rounded-md transition-all text-left ${
                          isActive
                            ? "bg-white/10 ring-1 ring-white/10"
                            : "hover:bg-white/5"
                        }`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${category.color} ${
                            isActive ? "ring-1 ring-white/30" : ""
                          }`}
                        />
                        <span
                          className={`text-[10px] flex-1 truncate ${
                            isActive
                              ? "text-white font-medium"
                              : "text-white/60"
                          }`}
                        >
                          {category.name}
                        </span>
                        {count > 0 && (
                          <span
                            className={`text-[8px] px-1 rounded-sm ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-white/5 text-white/30"
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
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
                    <h2 className="text-xl md:text-2xl font-bold text-white">
                      Calendar View
                    </h2>
                    {selectedCategory && (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/40 text-blue-300 text-xs md:text-sm font-medium">
                        <span>{selectedCategory}</span>
                        <button
                          onClick={() => setSelectedCategory(null)}
                          className="hover:text-blue-100 transition-colors"
                          title="Clear filter"
                        >
                          <XIcon size={14} weight="bold" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 md:gap-2 bg-white/5 md:bg-black/40 p-1 rounded-lg overflow-x-auto">
                    <button
                      onClick={() => setCalendarIconViewType("day")}
                      className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${
                        calendarIconViewType === "day"
                          ? "bg-blue-500 text-white"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      Day
                    </button>
                    <button
                      onClick={() => setCalendarIconViewType("week")}
                      className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${
                        calendarIconViewType === "week"
                          ? "bg-blue-500 text-white"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      Week
                    </button>
                    <button
                      onClick={() => setCalendarIconViewType("month")}
                      className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${
                        calendarIconViewType === "month"
                          ? "bg-blue-500 text-white"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      Month
                    </button>
                    <button
                      onClick={() => setCalendarIconViewType("year")}
                      className={`px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded transition-all whitespace-nowrap ${
                        calendarIconViewType === "year"
                          ? "bg-blue-500 text-white"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      Year
                    </button>
                  </div>
                </div>
              </div>

              {/* CalendarIcon Content - Scrollable */}
              <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 flex flex-col">
                {/* Day View */}
                {calendarIconViewType === "day" && (
                  <div className="flex flex-col h-full">
                    <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                      <button
                        onClick={previousDay}
                        className="text-white/70 hover:text-white transition-colors"
                      >
                        <CaretLeftIcon size={24} weight="bold" />
                      </button>
                      <h3 className="text-lg md:text-xl font-semibold text-white">
                        {dayViewDate.toLocaleDateString(undefined, {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                        })}
                      </h3>
                      <button
                        onClick={nextDay}
                        className="text-white/70 hover:text-white transition-colors"
                      >
                        <CaretRightIcon size={24} weight="bold" />
                      </button>
                      <button
                        onClick={goToToday}
                        className="flex items-center gap-1.5 px-3 py-1.5 ml-2 rounded-full bg-blue-500/15 border border-blue-500/40 text-blue-300 hover:bg-blue-500/25 hover:text-blue-200 transition-all text-xs font-medium"
                      >
                        <ArrowCounterClockwiseIcon size={14} weight="bold" />
                        Today
                      </button>
                    </div>
                    <div className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-xl md:rounded-2xl overflow-hidden flex-1 flex flex-col">
                      <div className="grid grid-cols-[60px_1fr] md:grid-cols-[80px_1fr] border-b border-white/10 p-3 md:p-4 bg-white/5 shrink-0">
                        <div className="text-white/40 text-xs md:text-sm font-semibold">
                          Time
                        </div>
                        <div className="text-white text-sm md:text-base font-semibold">
                          {dayViewDate.toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                            weekday: "long",
                          })}
                        </div>
                      </div>
                      <div className="flex-1 overflow-y-auto">
                        {Array.from({ length: 24 }).map((_, hour) => {
                          const dayStr = `${dayViewDate.getFullYear()}-${String(dayViewDate.getMonth() + 1).padStart(2, "0")}-${String(dayViewDate.getDate()).padStart(2, "0")}`;
                          const hourEvents = getEventsForHour(dayStr, hour);

                          return (
                            <div
                              key={hour}
                              className="grid grid-cols-[60px_1fr] md:grid-cols-[80px_1fr] border-b border-white/5 hover:bg-white/5 transition-colors"
                            >
                              <div className="p-2 md:p-4 text-white/40 text-[11px] md:text-sm text-right pr-3 md:pr-6">
                                {String(hour).padStart(2, "0")}:00
                              </div>
                              <div className="p-2 md:p-4 border-l border-white/5 min-h-14 md:min-h-20 space-y-1">
                                {hourEvents.map((event, i) => (
                                  <div
                                    key={i}
                                    className="bg-blue-500 text-white p-2 md:p-3 rounded-lg font-medium text-xs md:text-sm cursor-pointer hover:bg-blue-600 transition-colors touch-manipulation"
                                    onClick={() => {
                                      setSelectedDateEvents([event]);
                                      setSelectedDateLabel(
                                        new Date(
                                          event.start,
                                        ).toLocaleDateString(undefined, {
                                          weekday: "long",
                                          year: "numeric",
                                          month: "long",
                                          day: "numeric",
                                        }),
                                      );
                                      setSelectedEventDetail(null);
                                      setShowDateEventsModal(true);
                                    }}
                                  >
                                    <div className="font-semibold">
                                      {event.title}
                                    </div>
                                    {event.location && (
                                      <div className="text-xs opacity-80 mt-1">
                                        📍 {event.location}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Week View */}
                {calendarIconViewType === "week" &&
                  (() => {
                    const weekDays = Array.from({ length: 7 }).map((_, i) => {
                      const d = new Date(weekViewStart);
                      d.setDate(d.getDate() + i);
                      return d;
                    });
                    const weekEnd = weekDays[6];
                    const weekLabel =
                      weekViewStart.getMonth() === weekEnd.getMonth()
                        ? `${weekViewStart.toLocaleDateString(undefined, { month: "long", year: "numeric" })}`
                        : `${weekViewStart.toLocaleDateString(undefined, { month: "short" })} - ${weekEnd.toLocaleDateString(undefined, { month: "short", year: "numeric" })}`;
                    return (
                      <div className="flex flex-col h-full">
                        <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                          <button
                            onClick={previousWeek}
                            className="text-white/70 hover:text-white transition-colors"
                          >
                            <CaretLeftIcon size={24} weight="bold" />
                          </button>
                          <h3 className="text-lg md:text-xl font-semibold text-white">
                            {weekLabel}
                          </h3>
                          <button
                            onClick={nextWeek}
                            className="text-white/70 hover:text-white transition-colors"
                          >
                            <CaretRightIcon size={24} weight="bold" />
                          </button>
                          <button
                            onClick={goToToday}
                            className="flex items-center gap-1.5 px-3 py-1.5 ml-2 rounded-full bg-blue-500/15 border border-blue-500/40 text-blue-300 hover:bg-blue-500/25 hover:text-blue-200 transition-all text-xs font-medium"
                          >
                            <ArrowCounterClockwiseIcon
                              size={14}
                              weight="bold"
                            />
                            Today
                          </button>
                        </div>
                        <div className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-xl md:rounded-2xl overflow-hidden flex-1 flex flex-col">
                          <div className="overflow-x-auto flex-1 flex flex-col">
                            <div className="min-w-160 lg:min-w-0 flex flex-col flex-1">
                              {/* Week Header */}
                              <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-white/10 bg-white/5 shrink-0">
                                <div className="p-2 md:p-4 text-white/40 text-xs md:text-sm font-semibold">
                                  Time
                                </div>
                                {weekDays.map((wd, i) => {
                                  const isCurrentDay =
                                    wd.toDateString() === today.toDateString();
                                  return (
                                    <div
                                      key={i}
                                      className={`p-2 md:p-4 text-center border-l border-white/5 touch-manipulation ${isCurrentDay ? "bg-blue-500/20" : ""}`}
                                    >
                                      <div className="text-white/40 text-[10px] md:text-xs uppercase">
                                        {wd.toLocaleDateString(undefined, {
                                          weekday: "short",
                                        })}
                                      </div>
                                      <div
                                        className={`text-sm md:text-base font-semibold mt-0.5 md:mt-1 ${isCurrentDay ? "text-blue-300" : "text-white"}`}
                                      >
                                        {wd.getDate()}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              {/* Time Slots */}
                              <div className="flex-1 overflow-y-auto">
                                {Array.from({ length: 24 }).map((_, hour) => (
                                  <div
                                    key={hour}
                                    className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-white/5 hover:bg-white/5 transition-colors"
                                  >
                                    <div className="p-2 md:p-3 text-white/40 text-[11px] md:text-sm text-right pr-3 md:pr-4">
                                      {String(hour).padStart(2, "0")}:00
                                    </div>
                                    {weekDays.map((wd, day) => {
                                      const dayStr = `${wd.getFullYear()}-${String(wd.getMonth() + 1).padStart(2, "0")}-${String(wd.getDate()).padStart(2, "0")}`;
                                      const hourEvents = getEventsForHour(
                                        dayStr,
                                        hour,
                                      );
                                      return (
                                        <div
                                          key={day}
                                          className="p-1 md:p-2 border-l border-white/5 min-h-12 md:min-h-16 space-y-0.5 md:space-y-1 touch-manipulation"
                                        >
                                          {hourEvents.map((ev, ei) => (
                                            <div
                                              key={ei}
                                              onClick={() =>
                                                setSelectedEventDetail(ev)
                                              }
                                              className="bg-cyan-500 text-white text-[10px] md:text-xs p-1 md:p-1.5 rounded font-medium truncate cursor-pointer hover:bg-cyan-600 transition-colors touch-manipulation"
                                            >
                                              {ev.title}
                                            </div>
                                          ))}
                                        </div>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                {/* Month View */}
                {calendarIconViewType === "month" && (
                  <div className="max-w-5xl mx-auto h-full flex flex-col w-full">
                    <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                      <button
                        onClick={previousMonth}
                        className="text-white/70 hover:text-white transition-colors"
                      >
                        <CaretLeftIcon size={24} weight="bold" />
                      </button>
                      <h3 className="text-xl md:text-2xl font-semibold text-white">
                        {MONTH_NAMES[currentMonth]} {currentYear}
                      </h3>
                      <button
                        onClick={nextMonth}
                        className="text-white/70 hover:text-white transition-colors"
                      >
                        <CaretRightIcon size={24} weight="bold" />
                      </button>
                      <button
                        onClick={goToToday}
                        className="flex items-center gap-1.5 px-3 py-1.5 ml-2 rounded-full bg-blue-500/15 border border-blue-500/40 text-blue-300 hover:bg-blue-500/25 hover:text-blue-200 transition-all text-xs font-medium"
                      >
                        <ArrowCounterClockwiseIcon size={14} weight="bold" />
                        Today
                      </button>
                    </div>
                    <div className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-xl md:rounded-2xl p-3 md:p-6 lg:p-8 flex-1 flex flex-col">
                      <div className="grid grid-cols-7 gap-1 md:gap-3 lg:gap-6 mb-3 md:mb-4 lg:mb-6">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                          (day) => (
                            <div
                              key={day}
                              className="text-center text-white/60 text-[10px] md:text-xs lg:text-base font-semibold"
                            >
                              {day}
                            </div>
                          ),
                        )}
                      </div>
                      <div className="grid grid-cols-7 gap-1 md:gap-3 lg:gap-6 flex-1">
                        {calendarIconDays.map((day, index) => {
                          const dayEvents = day ? getEventsForDate(day) : [];
                          const hasEvents = dayEvents.length > 0;

                          return (
                            <div
                              key={index}
                              className={`
                                relative aspect-square flex flex-col items-center justify-start p-0.5 md:p-1.5 lg:p-2 text-xs md:text-sm lg:text-xl rounded-md md:rounded-lg lg:rounded-xl cursor-pointer transition-all touch-manipulation
                                ${!day ? "invisible" : ""}
                                ${isToday(day) ? "bg-blue-500 text-white font-bold ring-1 md:ring-2 lg:ring-4 ring-blue-400" : "text-white/80 hover:bg-white/10"}
                              `}
                              title={
                                hasEvents
                                  ? dayEvents.map((e) => e.title).join(", ")
                                  : ""
                              }
                            >
                              <span className="font-semibold text-[11px] md:text-sm lg:text-xl">
                                {day}
                              </span>
                              {hasEvents && (
                                <div className="mt-0.5 md:mt-1 w-full space-y-0.5 overflow-hidden">
                                  {dayEvents
                                    .slice(0, window.innerWidth < 768 ? 2 : 3)
                                    .map((event, i) => (
                                      <button
                                        key={i}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (day) handleOpenDateEvents(day);
                                        }}
                                        className={`text-[8px] md:text-[10px] lg:text-xs truncate px-0.5 md:px-1 py-0.5 rounded w-full text-left cursor-pointer hover:opacity-80 transition-opacity touch-manipulation ${
                                          isToday(day)
                                            ? "bg-white/20 text-white"
                                            : "bg-blue-500/80 text-white"
                                        }`}
                                      >
                                        {event.title}
                                      </button>
                                    ))}
                                  {dayEvents.length >
                                    (window.innerWidth < 768 ? 2 : 3) && (
                                    <div className="text-[8px] md:text-[10px] lg:text-xs text-white/60">
                                      +
                                      {dayEvents.length -
                                        (window.innerWidth < 768 ? 2 : 3)}{" "}
                                      more
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Year View */}
                {calendarIconViewType === "year" && (
                  <div className="h-full flex flex-col overflow-y-auto">
                    <div className="flex items-center justify-center gap-4 mb-6 shrink-0">
                      <button
                        onClick={previousYear}
                        className="text-white/70 hover:text-white transition-colors"
                      >
                        <CaretLeftIcon size={24} weight="bold" />
                      </button>
                      <h3 className="text-xl md:text-2xl font-semibold text-white">
                        {currentYear}
                      </h3>
                      <button
                        onClick={nextYear}
                        className="text-white/70 hover:text-white transition-colors"
                      >
                        <CaretRightIcon size={24} weight="bold" />
                      </button>
                      <button
                        onClick={goToToday}
                        className="flex items-center gap-1.5 px-3 py-1.5 ml-2 rounded-full bg-blue-500/15 border border-blue-500/40 text-blue-300 hover:bg-blue-500/25 hover:text-blue-200 transition-all text-xs font-medium"
                      >
                        <ArrowCounterClockwiseIcon size={14} weight="bold" />
                        Today
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6 pb-20 md:pb-8">
                      {Array.from({ length: 12 }).map((_, monthIndex) => {
                        const monthEvents = filteredCalendarEvents.filter(
                          (ev) => {
                            const d = new Date(ev.start);
                            return (
                              d.getFullYear() === currentYear &&
                              d.getMonth() === monthIndex
                            );
                          },
                        );
                        return (
                          <div
                            key={monthIndex}
                            className="bg-white/5 md:bg-black/20 backdrop-blur-sm border border-white/10 rounded-lg md:rounded-xl p-3 md:p-4 touch-manipulation"
                          >
                            <h3 className="text-white text-base font-semibold mb-3 flex items-center justify-between">
                              {MONTH_NAMES[monthIndex]}
                              {monthEvents.length > 0 && (
                                <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-xs">
                                  {monthEvents.length}
                                </span>
                              )}
                            </h3>
                            <div className="grid grid-cols-7 gap-1">
                              {["M", "T", "W", "T", "F", "S", "S"].map(
                                (day, i) => (
                                  <div
                                    key={i}
                                    className="text-center text-white/40 text-[10px] font-medium"
                                  >
                                    {day}
                                  </div>
                                ),
                              )}
                              {getCalendarIconDays(currentYear, monthIndex).map(
                                (day, i) => (
                                  <div
                                    key={i}
                                    className={`
                                                                aspect-square flex items-center justify-center text-[10px] rounded cursor-pointer transition-all
                                                                ${!day ? "invisible" : ""}
                                                                ${isToday(day) && monthIndex === today.getMonth() ? "bg-blue-500 text-white font-semibold" : "text-white/70 hover:bg-white/10"}
                                                            `}
                                  >
                                    {day}
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Main Content Area - Always visible */}
          <div
            className={`mt-5 flex-1 flex flex-col min-h-0 min-w-0 ${showCalendarIconView ? "hidden md:flex" : "flex"}`}
          >
            {/* Fixed Top Content (Mobile Buttons) */}
            <div className="shrink-0 px-4 md:px-6">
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
              </div>
            </div>

            {/* Scrollable Chat Content */}
            <div className="flex-1 overflow-y-auto no-scrollbar h-50% px-2 pb-28 sm:px-4 sm:pb-32 md:px-6 md:pb-6 scroll-smooth">
              <div className="max-w-3xl mx-auto min-h-full flex flex-col">
                {/* Reopened AI History Conversation */}
                {reopenedHistory ? (
                  <div className="flex flex-col gap-3 sm:gap-4 px-2 sm:px-4 py-4 sm:py-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ClockCounterClockwiseIcon
                          size={18}
                          className="text-purple-400 sm:w-5 sm:h-5"
                          weight="bold"
                        />
                        <h3 className="text-white font-semibold text-xs sm:text-sm">
                          Previous Conversation
                        </h3>
                      </div>
                      <button
                        onClick={() => setReopenedHistory(null)}
                        className="text-white/50 hover:text-white transition-colors"
                      >
                        <XIcon size={16} className="sm:w-4.5 sm:h-4.5" />
                      </button>
                    </div>

                    {/* Query */}
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg sm:rounded-xl p-3 sm:p-4">
                      <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-blue-400" />
                        <span className="text-blue-300 text-[10px] sm:text-xs font-semibold">
                          You
                        </span>
                      </div>
                      <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
                        {reopenedHistory.query}
                      </p>
                    </div>

                    {/* Response */}
                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg sm:rounded-xl p-3 sm:p-4">
                      <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-purple-400" />
                        <span className="text-purple-300 text-[10px] sm:text-xs font-semibold">
                          AI Assistant
                        </span>
                      </div>
                      <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                        {reopenedHistory.response}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <button
                        onClick={handleRerunHistory}
                        className="flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium text-xs sm:text-sm transition-colors"
                      >
                        <SparkleIcon
                          size={14}
                          className="sm:w-4 sm:h-4"
                          weight="fill"
                        />
                        Re-run this query
                      </button>
                      <button
                        onClick={() => {
                          handleDeleteAIHistory(reopenedHistory.id);
                          setReopenedHistory(null);
                        }}
                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs sm:text-sm hover:bg-red-500/20 transition-all"
                      >
                        <TrashIcon
                          size={14}
                          className="sm:w-4 sm:h-4"
                          weight="bold"
                        />
                        Delete
                      </button>
                    </div>
                  </div>
                ) : object ? (
                  <>
                    {error && (
                      <div className="text-red-500 mb-4 px-4">
                        {error.message}
                      </div>
                    )}

                    {object.event && (
                      <div className="flex flex-col gap-2 sm:gap-3 px-2 sm:px-4 text-xs sm:text-sm">
                        {object.event?.name && (
                          <div className="event-row">
                            <span className="event-title">Name</span>{" "}
                            <span className="wrap-break-word whitespace-pre-wrap">
                              {object.event.name}
                            </span>
                          </div>
                        )}
                        {object.event?.date && (
                          <div className="event-row">
                            <span className="event-title">Date</span>{" "}
                            <span className="wrap-break-word whitespace-pre-wrap">
                              {object.event.date}
                            </span>
                          </div>
                        )}
                        {object.event?.time && (
                          <div className="event-row">
                            <span className="event-title">Time</span>{" "}
                            <span className="wrap-break-word whitespace-pre-wrap">
                              {object.event.time}
                            </span>
                          </div>
                        )}
                        {object.event?.location && (
                          <div className="event-row">
                            <span className="event-title">Location</span>{" "}
                            <span className="wrap-break-word whitespace-pre-wrap">
                              {object.event.location}
                            </span>
                          </div>
                        )}
                        {object.event?.additional_info && (
                          <div className="flex flex-col items-start space-y-1.5 sm:space-y-2 mt-3 sm:mt-4">
                            <span className="event-title">Additional Info</span>{" "}
                            <div className="border-white/20 rounded-lg border-[1.75] p-3 pl-6 sm:p-6 sm:pl-10 w-full overflow-hidden">
                              <ol className="list-disc space-y-2 sm:space-y-3">
                                {object.event.additional_info.map(
                                  (info, index) => (
                                    <li
                                      key={index}
                                      className="text-white/70 wrap-break-word whitespace-pre-wrap"
                                    >
                                      {info}
                                    </li>
                                  ),
                                )}
                              </ol>
                            </div>
                          </div>
                        )}

                        {/* Confirm & Schedule Button */}
                        <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
                          <button
                            onClick={handleScheduleEvent}
                            disabled={
                              isScheduling || scheduleStatus.type === "success"
                            }
                            className="w-full flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-linear-to-r from-blue-500 to-purple-600 text-white font-semibold text-xs sm:text-sm hover:from-blue-600 hover:to-purple-700 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isScheduling ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Scheduling...</span>
                              </>
                            ) : scheduleStatus.type === "success" ? (
                              <>
                                <CheckSquareIcon size={20} weight="bold" />
                                <span>Scheduled!</span>
                              </>
                            ) : (
                              <>
                                <CalendarIcon size={20} weight="bold" />
                                <span>Confirm & Schedule to Calendar</span>
                              </>
                            )}
                          </button>

                          {/* Status Messages */}
                          {scheduleStatus.type && (
                            <div
                              className={`px-3 sm:px-4 py-2 sm:py-3 rounded-lg border text-xs sm:text-sm ${
                                scheduleStatus.type === "success"
                                  ? "bg-green-500/10 border-green-500/30 text-green-300"
                                  : "bg-red-500/10 border-red-500/30 text-red-300"
                              }`}
                            >
                              <p className="text-xs sm:text-sm">
                                {scheduleStatus.message}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div
                    className={`
                                    relative rounded-xl sm:rounded-2xl border-2 border-dashed transition-all
                                    ${dragActive ? "border-blue-400 bg-blue-500/10" : "border-white/20 bg-white/5"}
                                    backdrop-blur-sm py-6 px-3 sm:px-4 md:py-8 md:px-6 flex-1 flex flex-col items-center justify-center min-h-48 sm:min-h-56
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
                    </div>
                  </div>
                )}
                {/* Hidden file input - always in DOM for bottom bar upload */}
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  multiple
                />
                <div ref={scrollRef} />
              </div>
            </div>

            {/* Sticky Bottom Input Bar - ALWAYS VISIBLE */}
            <div className="shrink-0 sticky bottom-0 left-0 right-0 px-2 py-2 sm:px-4 sm:py-3 md:px-8 md:py-4 border-t border-white/10 bg-black/60 backdrop-blur-md z-30">
              <div className="max-w-3xl mx-auto">
                <div className="relative bg-black/80 backdrop-blur-md border border-white/20 rounded-xl sm:rounded-2xl p-2 sm:p-3 md:p-4">
                  <div className=" flex items-center gap-2 sm:gap-3">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                      placeholder="How can I help you?"
                      className="flex-1 bg-transparent text-white placeholder-white/40 text-xs sm:text-sm focus:outline-none min-w-0"
                    />

                    {/* Selected File Preview */}
                    {selectedFile && (
                      <div className="flex items-center gap-1.5 sm:gap-2 bg-white/10 px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg min-w-0">
                        <ImageIcon
                          size={14}
                          className="text-blue-300 shrink-0"
                        />
                        <span className="text-[10px] sm:text-xs text-white/90 max-w-16 sm:max-w-25 truncate hidden sm:inline">
                          {selectedFile.name}
                        </span>
                        <button
                          onClick={removeFile}
                          className="text-white/60 hover:text-white transition-colors"
                        >
                          <XIcon size={14} />
                        </button>
                      </div>
                    )}

                    {/* Action Icons */}
                    <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
                      <button
                        onClick={handleLinkInput}
                        className="text-white/40 hover:text-white transition-colors"
                        title="Paste Link"
                      >
                        <LinkIcon size={16} className="sm:w-5 sm:h-5" />
                      </button>
                      <button
                        onClick={handleVoiceInput}
                        className={`transition-colors ${isListening ? "text-red-500 animate-pulse" : "text-white/40 hover:text-white"}`}
                        title="Voice Input"
                      >
                        <MicrophoneIcon size={16} className="sm:w-5 sm:h-5" />
                      </button>
                      <button
                        onClick={handleFileSelect}
                        className="text-white/40 hover:text-white transition-colors"
                        title="Upload Image"
                      >
                        <ImageIcon size={16} className="sm:w-5 sm:h-5" />
                      </button>
                      <button className="text-white/40 hover:text-white transition-colors hidden sm:block">
                        <DotsNineIcon size={16} className="sm:w-5 sm:h-5" />
                      </button>

                      {/* Divider */}
                      <div className="w-px h-5 sm:h-6 bg-white/20" />

                      {/* Send Button */}
                      {isLoading ? (
                        <button
                          onClick={stop}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-all duration-300 hover:shadow-lg bg-red-500 hover:bg-red-600 shrink-0"
                        >
                          <StopCircleIcon
                            size={14}
                            weight="bold"
                            className="text-white sm:w-4.5 sm:h-4.5"
                          />
                        </button>
                      ) : (
                        <button
                          onClick={handleSubmit}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30 bg-blue-500 hover:bg-blue-600 shrink-0"
                        >
                          <PaperPlaneTiltIcon
                            size={14}
                            className="text-white sm:w-4.5 sm:h-4.5"
                            weight="fill"
                          />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tasks Modal */}
      {showTasksModal && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowTasksModal(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-full md:max-w-2xl max-h-[90vh] md:max-h-[80vh] bg-gray-900/90 md:bg-gray-900/80 backdrop-blur-xl border-t md:border border-white/20 rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowTasksModal(false)}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  <CaretLeftIcon size={24} weight="bold" />
                </button>
                <h2 className="text-xl font-semibold text-white">
                  Upcoming Tasks
                </h2>
              </div>
              <button
                onClick={() => setShowNewTaskInput(!showNewTaskInput)}
                className="text-white/70 hover:text-white transition-colors"
              >
                <PlusIcon size={24} weight="bold" />
              </button>
            </div>

            {/* New Task Input */}
            {showNewTaskInput && (
              <div className="px-6 pt-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCreateTask();
                  }}
                  className="flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Enter new task..."
                    className="flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!newTaskTitle.trim() || isCreatingTask}
                    className="shrink-0 px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors"
                  >
                    {isCreatingTask ? "Adding..." : "Add"}
                  </button>
                </form>
              </div>
            )}

            {/* Tasks List */}
            <div className="p-4 md:p-6 space-y-3 overflow-y-auto flex-1 min-h-0">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-4 px-4 py-4 bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-black/60 transition-all group"
                >
                  {/* Checkbox Toggle */}
                  <button
                    className="shrink-0"
                    onClick={() => handleToggleTask(task.id, task.completed)}
                    disabled={isTogglingTask === task.id}
                  >
                    <CheckSquareIcon
                      size={32}
                      className={
                        task.completed ? "text-green-400" : "text-white/40"
                      }
                      weight={task.completed ? "fill" : "regular"}
                    />
                  </button>

                  {/* Task Content */}
                  <div className="flex-1">
                    <h3
                      className={`font-medium text-base mb-1 ${task.completed ? "text-white/40 line-through" : "text-white"}`}
                    >
                      {task.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-white/50 text-xs">
                      <ClockIcon size={12} weight="bold" />
                      <span>{new Date(task.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      className="p-2 text-red-400/60 hover:text-red-400 transition-colors"
                      disabled={isDeletingTask === task.id}
                      onClick={() => handleDeleteTask(task.id)}
                    >
                      {isDeletingTask === task.id ? (
                        <div className="w-5 h-5 border-2 border-red-400/60 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <TrashIcon size={20} weight="bold" />
                      )}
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
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowAIHistoryModal(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-full md:max-w-2xl max-h-[90vh] md:max-h-[80vh] bg-gray-900/90 md:bg-gray-900/80 backdrop-blur-xl border-t md:border border-white/20 rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-white/10 shrink-0">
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
                onClick={handleClearAllAIHistory}
                className="text-white/70 hover:text-white transition-colors text-sm"
              >
                Clear All
              </button>
            </div>

            {/* History List */}
            <div className="p-4 md:p-6 space-y-4 overflow-y-auto flex-1 min-h-0">
              {aiHistory.map((item) => (
                <div
                  key={item.id}
                  className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:bg-black/60 transition-all group cursor-pointer"
                  onClick={() =>
                    handleReopenHistory({
                      id: item.id,
                      query: item.query,
                      response: item.response,
                      type: item.type,
                    })
                  }
                  title="Click to reopen this conversation"
                >
                  {/* Timestamp and Actions */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-white/50 text-xs">
                      <ClockIcon size={12} weight="bold" />
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                    </div>
                    <button
                      className="p-1.5 text-red-400/60 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAIHistory(item.id);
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
                      <p className="text-white/90 text-sm font-medium">
                        AI Assistant
                      </p>
                    </div>
                    <p className="text-white/70 text-sm pl-3.5">
                      {item.response}
                    </p>
                  </div>

                  {/* Type Badge */}
                  <div className="mt-3 flex gap-2">
                    <span
                      className={`
                                            px-2 py-1 rounded-md text-xs font-medium
                                            ${item.type === "calendarIcon" ? "bg-blue-500/20 text-blue-300" : ""}
                                            ${item.type === "image" ? "bg-purple-500/20 text-purple-300" : ""}
                                            ${item.type === "reminder" ? "bg-green-500/20 text-green-300" : ""}
                                        `}
                    >
                      {item.type === "calendarIcon" && "📅 CalendarIcon"}
                      {item.type === "image" && "🖼️ Image"}
                      {item.type === "reminder" && "🔔 Reminder"}
                    </span>
                  </div>
                </div>
              ))}

              {aiHistory.length === 0 && (
                <div className="text-center py-12">
                  <ClockCounterClockwiseIcon
                    size={48}
                    className="text-white/20 mx-auto mb-3"
                    weight="duotone"
                  />
                  <p className="text-white/40 text-sm">
                    No AI conversation history
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Date Events Popup — lists ALL events for a clicked date */}
      {showDateEventsModal && !selectedEventDetail && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowDateEventsModal(false)}
          />
          <div className="relative w-full max-w-full md:max-w-lg max-h-[90vh] md:max-h-[80vh] bg-gray-900/90 md:bg-gray-900/80 backdrop-blur-xl border-t md:border border-white/20 rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <CalendarIcon
                  size={22}
                  className="text-blue-400"
                  weight="bold"
                />
                <div>
                  <h2 className="text-lg font-semibold text-white">Events</h2>
                  <p className="text-xs text-white/50">{selectedDateLabel}</p>
                </div>
              </div>
              <button
                onClick={() => setShowDateEventsModal(false)}
                className="text-white/70 hover:text-white transition-colors"
              >
                <XIcon size={24} />
              </button>
            </div>

            {/* Events List */}
            <div className="p-4 space-y-3 overflow-y-auto flex-1 min-h-0">
              {selectedDateEvents.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarIcon
                    size={40}
                    className="text-white/20 mx-auto mb-3"
                    weight="duotone"
                  />
                  <p className="text-white/40 text-sm">
                    No events on this date
                  </p>
                </div>
              ) : (
                selectedDateEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:bg-black/60 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      {/* Event info — clickable to show detail */}
                      <button
                        className="flex-1 text-left"
                        onClick={() => setSelectedEventDetail(event)}
                      >
                        <h3 className="text-white font-medium text-base mb-1">
                          {event.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-white/50 text-xs">
                          <span className="flex items-center gap-1">
                            <ClockIcon size={12} weight="bold" />
                            {new Date(event.start).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {event.end &&
                              ` – ${new Date(event.end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPinIcon size={12} weight="bold" />
                              {event.location}
                            </span>
                          )}
                        </div>
                        {event.description && (
                          <p className="text-white/40 text-xs mt-1.5 line-clamp-2">
                            {event.description}
                          </p>
                        )}
                      </button>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditEvent(event)}
                          className="p-2 text-white/60 hover:text-blue-400 transition-colors rounded-lg hover:bg-white/5"
                          title="Edit event"
                        >
                          <PencilSimpleIcon size={18} weight="bold" />
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          disabled={isDeletingEvent === event.id}
                          className="p-2 text-red-400/60 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5 disabled:opacity-30"
                          title="Delete event"
                        >
                          {isDeletingEvent === event.id ? (
                            <div className="w-4.5 h-4.5 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                          ) : (
                            <TrashIcon size={18} weight="bold" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Single Event Detail Modal (drill-down from date popup) */}
      {selectedEventDetail && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => {
              setSelectedEventDetail(null);
            }}
          />
          <div className="relative w-full max-w-full md:max-w-lg max-h-[90vh] md:max-h-[80vh] bg-gray-900/90 md:bg-gray-900/80 backdrop-blur-xl border-t md:border border-white/20 rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            {/* Header */}
            <div className="p-4 md:p-6 border-b border-white/10 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedEventDetail(null)}
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    <CaretLeftIcon size={22} weight="bold" />
                  </button>
                  <h2 className="text-xl font-semibold text-white truncate pr-4">
                    {selectedEventDetail.title}
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setSelectedEventDetail(null);
                    setShowDateEventsModal(false);
                  }}
                  className="text-white/70 hover:text-white transition-colors shrink-0"
                >
                  <XIcon size={24} />
                </button>
              </div>
            </div>

            {/* Event Details */}
            <div className="p-4 md:p-6 space-y-4 overflow-y-auto flex-1 min-h-0">
              <div className="flex items-center gap-3 text-white/70">
                <CalendarIcon
                  size={20}
                  className="text-blue-400 shrink-0"
                  weight="bold"
                />
                <span className="text-sm">
                  {new Date(selectedEventDetail.start).toLocaleDateString(
                    undefined,
                    {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    },
                  )}
                </span>
              </div>
              <div className="flex items-center gap-3 text-white/70">
                <ClockIcon
                  size={20}
                  className="text-blue-400 shrink-0"
                  weight="bold"
                />
                <span className="text-sm">
                  {new Date(selectedEventDetail.start).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {selectedEventDetail.end &&
                    ` – ${new Date(selectedEventDetail.end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                </span>
              </div>
              {selectedEventDetail.location && (
                <div className="flex items-center gap-3 text-white/70">
                  <MapPinIcon
                    size={20}
                    className="text-blue-400 shrink-0"
                    weight="bold"
                  />
                  <span className="text-sm">
                    {selectedEventDetail.location}
                  </span>
                </div>
              )}
              {selectedEventDetail.description && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-white/60 text-sm leading-relaxed">
                  {selectedEventDetail.description}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-4 md:p-6 border-t border-white/10 space-y-3 shrink-0">
              {selectedEventDetail.googleCalendarLink && (
                <a
                  href={selectedEventDetail.googleCalendarLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/80 text-sm font-medium hover:bg-white/10 transition-all"
                >
                  <CalendarIcon
                    size={18}
                    weight="bold"
                    className="text-green-400"
                  />
                  Open in Google Calendar
                </a>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => handleEditWithAI(selectedEventDetail)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-linear-to-r from-blue-500 to-purple-600 text-white font-semibold text-sm hover:from-blue-600 hover:to-purple-700 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
                >
                  <SparkleIcon size={18} weight="fill" />
                  Edit with AI
                </button>
                <button
                  onClick={() => handleDeleteEvent(selectedEventDetail.id)}
                  disabled={isDeletingEvent === selectedEventDetail.id}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm hover:bg-red-500/20 transition-all disabled:opacity-30"
                >
                  {isDeletingEvent === selectedEventDetail.id ? (
                    <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                  ) : (
                    <TrashIcon size={18} weight="bold" />
                  )}
                  Delete
                </button>
                <button
                  onClick={() => {
                    setSelectedEventDetail(null);
                    setShowDateEventsModal(false);
                  }}
                  className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/70 text-sm hover:bg-white/10 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
