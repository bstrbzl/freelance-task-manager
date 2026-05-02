import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { assertNonEmptyString, assertNumberInRange, parseApiError } from "@/lib/validation";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();
    const orderId = assertNumberInRange(id, "Order", 1, Number.MAX_SAFE_INTEGER);

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: user.id
      }
    });

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    const task = await prisma.taskItem.create({
      data: {
        title: assertNonEmptyString(body.title, "Task title"),
        orderId: order.id
      }
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    const parsedError = parseApiError(error, "Invalid task data.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}
