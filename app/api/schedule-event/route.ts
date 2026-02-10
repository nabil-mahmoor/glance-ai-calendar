import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// Helper function to format date/time for Google Calendar URL
function formatDateTimeForCalendar(date: string, time: string): string {
    // Combine date and time, remove hyphens, colons, and periods
    // Format: YYYYMMDDTHHMMSS
    const dateTime = `${date}T${time}`;
    return dateTime.replace(/[-:.]/g, "");
}

// Helper function to pad numbers with leading zero
function pad(num: number): string {
    return num.toString().padStart(2, "0");
}

// Helper function to create Google Calendar "Add to Calendar" link
function createGoogleCalendarLink(event: {
    name: string;
    date: string;
    time: string;
    location?: string;
    additional_info?: string[];
}): string {
    const startDateTime = formatDateTimeForCalendar(event.date, event.time);

    // Calculate end time (1 hour after start) - stay in local time
    const [year, month, day] = event.date.split("-").map(Number);

    // Handle time with or without seconds
    const timeParts = event.time.split(":");
    const hours = Number(timeParts[0]);
    const minutes = Number(timeParts[1]);
    const seconds = timeParts[2] ? Number(timeParts[2]) : 0;

    const startDate = new Date(year, month - 1, day, hours, minutes, seconds);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

    // Format end date manually to avoid timezone conversion
    const endDateStr = `${endDate.getFullYear()}-${pad(endDate.getMonth() + 1)}-${pad(endDate.getDate())}`;
    const endTimeStr = `${pad(endDate.getHours())}:${pad(endDate.getMinutes())}:${pad(endDate.getSeconds())}`;
    const endDateTime = formatDateTimeForCalendar(endDateStr, endTimeStr);

    // Build description from additional_info
    let description = "";
    if (event.additional_info && event.additional_info.length > 0) {
        description = event.additional_info.join("\n");
    }

    // Construct the Google Calendar URL
    const params = new URLSearchParams({
        action: "TEMPLATE",
        text: event.name,
        dates: `${startDateTime}/${endDateTime}`,
        details: description,
        location: event.location || "",
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export async function POST(req: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return Response.json(
                { success: false, message: "Unauthorized. Please log in." },
                { status: 401 }
            );
        }

        const { event } = await req.json();

        if (!event || !event.name || !event.date || !event.time) {
            return Response.json(
                {
                    success: false,
                    message: "Missing required event fields (name, date, or time)."
                },
                { status: 400 }
            );
        }

        // Generate Google Calendar link
        const calendarLink = createGoogleCalendarLink(event);

        // Calculate end time for database storage
        const timeParts = event.time.split(":");
        const hours = Number(timeParts[0]);
        const minutes = Number(timeParts[1]);
        const seconds = timeParts[2] ? Number(timeParts[2]) : 0;

        const startDate = new Date(event.date);
        startDate.setHours(hours, minutes, seconds);
        const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

        const endDateStr = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;
        const endTimeStr = `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}:${String(endDate.getSeconds()).padStart(2, "0")}`;

        // Save event to database
        const prisma = (await import("@/lib/db")).default;
        const savedEvent = await prisma.event.create({
            data: {
                userId: session.user.id,
                title: event.name,
                startDate: event.date,
                startTime: event.time,
                endDate: endDateStr,
                endTime: endTimeStr,
                location: event.location || null,
                description: event.additional_info?.join("\n") || null,
                googleCalendarLink: calendarLink,
            },
        });

        // Create a task for the event
        // TODO: Uncomment after running 'npx prisma generate'
        // await prisma.task.create({
        //     data: {
        //         userId: session.user.id,
        //         title: event.name,
        //         completed: false,
        //     },
        // });

        // Log AI history
        // TODO: Uncomment after running 'npx prisma generate'
        // await prisma.aIHistory.create({
        //     data: {
        //         userId: session.user.id,
        //         query: `Schedule event: ${event.name}`,
        //         response: `Event "${event.name}" scheduled for ${event.date} at ${event.time} ${event.location ? `at ${event.location}` : ""}`,
        //         type: "calendar",
        //     },
        // });

        return Response.json({
            success: true,
            calendarLink: calendarLink,
            eventId: savedEvent.id,
            message: "Calendar link generated! Click to add to your Google Calendar.",
        });
    } catch (error) {
        console.error("Error generating calendar link:", error);

        return Response.json(
            {
                success: false,
                message: `Failed to generate calendar link: ${error instanceof Error ? error.message : "Unknown error"}`
            },
            { status: 500 }
        );
    }
}
