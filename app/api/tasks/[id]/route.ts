import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { assertNonEmptyString, assertNumberInRange, parseApiError } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();
    const taskId = assertNumberInRange(id, "Task", 1, Number.MAX_SAFE_INTEGER);

    const task = await prisma.taskItem.findFirst({
      where: {
        id: taskId,
        order: {
          userId: user.id
        }
      }
    });

    if (!task) {
      return NextResponse.json({ message: "Task not found." }, { status: 404 });
    }

    const updated = await prisma.taskItem.update({
      where: { id: task.id },
      data: {
        title: body.title !== undefined ? assertNonEmptyString(body.title, "Task title") : undefined,
        completed: body.completed !== undefined ? Boolean(body.completed) : undefined
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    const parsedError = parseApiError(error, "Invalid task data.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const taskId = assertNumberInRange(id, "Task", 1, Number.MAX_SAFE_INTEGER);

    const task = await prisma.taskItem.findFirst({
      where: {
        id: taskId,
        order: {
          userId: user.id
        }
      }
    });

    if (!task) {
      return NextResponse.json({ message: "Task not found." }, { status: 404 });
    }

    await prisma.taskItem.delete({ where: { id: task.id } });

    return NextResponse.json({ message: "Task deleted." });
  } catch (error) {
    const parsedError = parseApiError(error, "Task not found.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}
