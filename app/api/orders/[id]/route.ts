import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import {
  assertOrderStatus,
  assertPositiveNumber,
  assertValidDate,
  assertNonEmptyString,
  parseOptionalString,
  parseApiError,
  assertNumberInRange
} from "@/lib/validation";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();
    const orderId = assertNumberInRange(id, "Order", 1, Number.MAX_SAFE_INTEGER);

    const order = await prisma.order.update({
      where: {
        id: orderId,
        userId: user.id
      },
      data: {
        title: body.title !== undefined ? assertNonEmptyString(body.title, "Title") : undefined,
        price: body.price !== undefined ? assertPositiveNumber(body.price, "Price") : undefined,
        deadline: body.deadline !== undefined ? assertValidDate(body.deadline, "Deadline") : undefined,
        status: body.status !== undefined ? assertOrderStatus(body.status) : undefined,
        description: body.description !== undefined ? parseOptionalString(body.description) : undefined,
        clientId: body.clientId !== undefined
          ? assertNumberInRange(body.clientId, "Client", 1, Number.MAX_SAFE_INTEGER)
          : undefined
      },
      include: {
        client: true,
        review: true,
        tasks: true
      }
    });

    return NextResponse.json(order);
  } catch (error) {
    const parsedError = parseApiError(error, "Order not found.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const orderId = assertNumberInRange(id, "Order", 1, Number.MAX_SAFE_INTEGER);

    await prisma.order.delete({
      where: {
        id: orderId,
        userId: user.id
      }
    });

    return NextResponse.json({ message: "Order deleted." });
  } catch (error) {
    const parsedError = parseApiError(error, "Order not found.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}
