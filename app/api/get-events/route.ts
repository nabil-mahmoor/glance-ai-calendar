import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/db";

export async function GET(req: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return Response.json(
                { success: false, message: "Unauthorized. Please log in.", events: [] },
                { status: 401 }
            );
        }

        // Fetch events from database
        const events = await prisma.event.findMany({
            where: {
                userId: session.user.id,
            },
            orderBy: {
                startDate: "asc",
            },
        });

        // Format events for frontend
        const formattedEvents = events.map((event) => {
            const start = `${event.startDate}T${event.startTime}`;
            const end = event.endDate && event.endTime
                ? `${event.endDate}T${event.endTime}`
                : start;

            return {
                id: event.id,
                title: event.title,
                start: start,
                end: end,
                location: event.location || "",
                description: event.description || "",
                color: "default",
                googleCalendarLink: event.googleCalendarLink || "",
            };
        });

        return Response.json({
            success: true,
            events: formattedEvents,
            message: "Events fetched successfully",
        });
    } catch (error) {
        console.error("Error fetching events:", error);

        return Response.json(
            {
                success: false,
                message: `Failed to fetch events: ${error instanceof Error ? error.message : "Unknown error"}`,
                events: []
            },
            { status: 500 }
        );
    }
}
