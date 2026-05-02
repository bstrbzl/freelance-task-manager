import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import {
  assertOrderStatus,
  assertPositiveNumber,
  assertValidDate,
  assertNonEmptyString,
  parseApiError,
  assertNumberInRange,
  parseOptionalString
} from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireUser();

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        client: true,
        review: true,
        tasks: {
          orderBy: { createdAt: "asc" }
        }
      },
      orderBy: { deadline: "asc" }
    });

    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const clientId = assertNumberInRange(body.clientId, "Client", 1, Number.MAX_SAFE_INTEGER);

    const order = await prisma.order.create({
      data: {
        title: assertNonEmptyString(body.title, "Title"),
        price: assertPositiveNumber(body.price, "Price"),
        deadline: assertValidDate(body.deadline, "Deadline"),
        status: assertOrderStatus(body.status),
        description: parseOptionalString(body.description),
        clientId,
        userId: user.id
      },
      include: {
        client: true,
        review: true,
        tasks: true
      }
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    const parsedError = parseApiError(error, "Failed to create order.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}
