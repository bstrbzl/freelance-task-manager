import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import {
  assertNonEmptyString,
  assertNumberInRange,
  parseApiError,
  parseOptionalString
} from "@/lib/validation";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await request.json();
    const clientId = assertNumberInRange(id, "Client", 1, Number.MAX_SAFE_INTEGER);

    const client = await prisma.client.update({
      where: {
        id: clientId,
        userId: user.id
      },
      data: {
        name: assertNonEmptyString(body.name, "Name"),
        contact: parseOptionalString(body.contact),
        telegram: parseOptionalString(body.telegram),
        instagram: parseOptionalString(body.instagram),
        rating: assertNumberInRange(body.rating ?? 5, "Rating", 1, 5),
        notes: parseOptionalString(body.notes)
      }
    });

    return NextResponse.json(client);
  } catch (error) {
    const parsedError = parseApiError(error, "Client not found.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const clientId = assertNumberInRange(id, "Client", 1, Number.MAX_SAFE_INTEGER);

    await prisma.client.delete({
      where: {
        id: clientId,
        userId: user.id
      }
    });

    return NextResponse.json({ message: "Client deleted." });
  } catch (error) {
    const parsedError = parseApiError(error, "Client not found.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}
