import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/db";

// GET - Fetch all tasks for the user
export async function GET(req: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return Response.json(
                { success: false, message: "Unauthorized. Please log in.", tasks: [] },
                { status: 401 }
            );
        }

        const tasks = await prisma.task.findMany({
            where: {
                userId: session.user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return Response.json({
            success: true,
            tasks: tasks,
            message: "Tasks fetched successfully",
        });
    } catch (error) {
        console.error("Error fetching tasks:", error);
        return Response.json(
            {
                success: false,
                message: `Failed to fetch tasks: ${error instanceof Error ? error.message : "Unknown error"}`,
                tasks: []
            },
            { status: 500 }
        );
    }
}

// POST - Create a new task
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

        const { title } = await req.json();

        if (!title) {
            return Response.json(
                { success: false, message: "Task title is required." },
                { status: 400 }
            );
        }

        const task = await prisma.task.create({
            data: {
                userId: session.user.id,
                title: title,
            },
        });

        return Response.json({
            success: true,
            task: task,
            message: "Task created successfully",
        });
    } catch (error) {
        console.error("Error creating task:", error);
        return Response.json(
            {
                success: false,
                message: `Failed to create task: ${error instanceof Error ? error.message : "Unknown error"}`
            },
            { status: 500 }
        );
    }
}

// PATCH - Update task (toggle completed)
export async function PATCH(req: Request) {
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

        const { id, completed } = await req.json();

        if (!id) {
            return Response.json(
                { success: false, message: "Task ID is required." },
                { status: 400 }
            );
        }

        const task = await prisma.task.update({
            where: {
                id: id,
            },
            data: {
                completed: completed,
            },
        });

        return Response.json({
            success: true,
            task: task,
            message: "Task updated successfully",
        });
    } catch (error) {
        console.error("Error updating task:", error);
        return Response.json(
            {
                success: false,
                message: `Failed to update task: ${error instanceof Error ? error.message : "Unknown error"}`
            },
            { status: 500 }
        );
    }
}

// DELETE - Delete a task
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

        if (!id) {
            return Response.json(
                { success: false, message: "Task ID is required." },
                { status: 400 }
            );
        }

        await prisma.task.delete({
            where: {
                id: id,
            },
        });

        return Response.json({
            success: true,
            message: "Task deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting task:", error);
        return Response.json(
            {
                success: false,
                message: `Failed to delete task: ${error instanceof Error ? error.message : "Unknown error"}`
            },
            { status: 500 }
        );
    }
}
