import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { assertNumberInRange, parseApiError, parseOptionalString } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const orderId = assertNumberInRange(body.orderId, "Order", 1, Number.MAX_SAFE_INTEGER);

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: user.id },
      include: { client: true, review: true }
    });

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    if (order.status !== "COMPLETED" && order.status !== "PAID") {
      return NextResponse.json(
        { message: "Client rating is available only for completed or paid orders." },
        { status: 400 }
      );
    }

    if (order.review) {
      return NextResponse.json({ message: "Rating for this order already exists." }, { status: 409 });
    }

    const paysOnTime = assertNumberInRange(body.paysOnTime, "Pays on time", 1, 5);
    const clarity = assertNumberInRange(body.clarity, "Task clarity", 1, 5);
    const revisions = assertNumberInRange(body.revisions, "Revision comfort", 1, 5);
    const communication = assertNumberInRange(body.communication, "Communication comfort", 1, 5);

    await prisma.clientReview.create({
      data: {
        orderId: order.id,
        clientId: order.clientId,
        paysOnTime,
        clarity,
        revisions,
        communication,
        comment: parseOptionalString(body.comment)
      }
    });

    const clientReviews = await prisma.clientReview.findMany({
      where: { clientId: order.clientId },
      select: {
        paysOnTime: true,
        clarity: true,
        revisions: true,
        communication: true
      }
    });

    const average = clientReviews.reduce((sum, review) => {
      const score = (review.paysOnTime + review.clarity + review.revisions + review.communication) / 4;
      return sum + score;
    }, 0) / clientReviews.length;

    await prisma.client.update({
      where: { id: order.clientId },
      data: { rating: Math.max(1, Math.min(5, Math.round(average))) }
    });

    return NextResponse.json({ message: "Client rating saved." }, { status: 201 });
  } catch (error) {
    const parsedError = parseApiError(error, "Failed to save client rating.");
    return NextResponse.json({ message: parsedError.message }, { status: parsedError.status });
  }
}
