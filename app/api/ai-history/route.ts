import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/db";

// GET - Fetch AI history for the user
export async function GET(req: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return Response.json(
                { success: false, message: "Unauthorized. Please log in.", history: [] },
                { status: 401 }
            );
        }

        const history = await prisma.aIHistory.findMany({
            where: {
                userId: session.user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
            take: 50, // Limit to last 50 entries
        });

        return Response.json({
            success: true,
            history: history,
            message: "AI history fetched successfully",
        });
    } catch (error) {
        console.error("Error fetching AI history:", error);
        return Response.json(
            {
                success: false,
                message: `Failed to fetch AI history: ${error instanceof Error ? error.message : "Unknown error"}`,
                history: []
            },
            { status: 500 }
        );
    }
}

// POST - Create new AI history entry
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

        const { query, response, type } = await req.json();

        if (!query || !response) {
            return Response.json(
                { success: false, message: "Query and response are required." },
                { status: 400 }
            );
        }

        const historyEntry = await prisma.aIHistory.create({
            data: {
                userId: session.user.id,
                query: query,
                response: response,
                type: type || "general",
            },
        });

        return Response.json({
            success: true,
            history: historyEntry,
            message: "AI history entry created successfully",
        });
    } catch (error) {
        console.error("Error creating AI history:", error);
        return Response.json(
            {
                success: false,
                message: `Failed to create AI history: ${error instanceof Error ? error.message : "Unknown error"}`
            },
            { status: 500 }
        );
    }
}

// DELETE - Clear AI history
export async function DELETE(req: Request) {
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

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (id) {
            // Delete specific entry
            await prisma.aIHistory.delete({
                where: {
                    id: id,
                },
            });
        } else {
            // Delete all history for user
            await prisma.aIHistory.deleteMany({
                where: {
                    userId: session.user.id,
                },
            });
        }

        return Response.json({
            success: true,
            message: id ? "AI history entry deleted successfully" : "AI history cleared successfully",
        });
    } catch (error) {
        console.error("Error deleting AI history:", error);
        return Response.json(
            {
                success: false,
                message: `Failed to delete AI history: ${error instanceof Error ? error.message : "Unknown error"}`
            },
            { status: 500 }
        );
    }
}
