import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import {
  assertNonEmptyString,
  assertNumberInRange,
  parseApiError,
  parseOptionalString
} from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireUser();

    const clients = await prisma.client.findMany({
      where: { userId: user.id },
      include: { orders: true },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(clients);
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();

    const client = await prisma.client.create({
      data: {
        name: assertNonEmptyString(body.name, "Name"),
        contact: parseOptionalString(body.contact),
        telegram: parseOptionalString(body.telegram),
        instagram: parseOptionalString(body.instagram),
        rating: assertNumberInRange(body.rating ?? 5, "Rating", 1, 5),
        notes: parseOptionalString(body.notes),
        userId: user.id
      }
    });

    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    const parsedError = parseApiError(error, "Failed to create client.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}
