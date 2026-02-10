import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/db";

// DELETE /api/events/[id] — remove a single event
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    // Verify the event belongs to the user
    const event = await prisma.event.findUnique({ where: { id } });

    if (!event) {
      return Response.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    if (event.userId !== session.user.id) {
      return Response.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    await prisma.event.delete({ where: { id } });

    return Response.json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting event:", error);
    return Response.json(
      {
        success: false,
        message: `Failed to delete event: ${error instanceof Error ? error.message : "Unknown error"}`,
      },
      { status: 500 }
    );
  }
}

// PUT /api/events/[id] — update an existing event
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await req.json();

    // Verify the event belongs to the user
    const existingEvent = await prisma.event.findUnique({ where: { id } });

    if (!existingEvent) {
      return Response.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    if (existingEvent.userId !== session.user.id) {
      return Response.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        title: body.title ?? existingEvent.title,
        startDate: body.startDate ?? existingEvent.startDate,
        startTime: body.startTime ?? existingEvent.startTime,
        endDate: body.endDate ?? existingEvent.endDate,
        endTime: body.endTime ?? existingEvent.endTime,
        location: body.location ?? existingEvent.location,
        description: body.description ?? existingEvent.description,
      },
    });

    // Format for frontend
    const start = `${updatedEvent.startDate}T${updatedEvent.startTime}`;
    const end =
      updatedEvent.endDate && updatedEvent.endTime
        ? `${updatedEvent.endDate}T${updatedEvent.endTime}`
        : start;

    return Response.json({
      success: true,
      event: {
        id: updatedEvent.id,
        title: updatedEvent.title,
        start,
        end,
        location: updatedEvent.location || "",
        description: updatedEvent.description || "",
        color: "default",
      },
      message: "Event updated successfully.",
    });
  } catch (error) {
    console.error("Error updating event:", error);
    return Response.json(
      {
        success: false,
        message: `Failed to update event: ${error instanceof Error ? error.message : "Unknown error"}`,
      },
      { status: 500 }
    );
  }
}
