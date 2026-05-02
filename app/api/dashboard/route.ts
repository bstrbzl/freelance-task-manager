import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireUser();

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: { client: true }
    });

    const now = new Date();

    const activeOrders = orders.filter((order) =>
      order.status === "NEW" || order.status === "IN_PROGRESS"
    );

    const overdueOrders = orders.filter((order) =>
      order.deadline < now && order.status !== "COMPLETED" && order.status !== "PAID"
    );

    const totalIncome = orders
      .filter((order) => order.status === "PAID")
      .reduce((sum, order) => sum + order.price, 0);

    const expectedIncome = orders
      .filter((order) => order.status !== "PAID")
      .reduce((sum, order) => sum + order.price, 0);

    const upcomingDeadlines = orders
      .filter((order) => order.status !== "PAID" && order.status !== "COMPLETED")
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
      .slice(0, 5);

    const deadlineAlerts = orders
      .filter((order) => order.status !== "PAID" && order.status !== "COMPLETED")
      .map((order) => {
        const msDiff = order.deadline.getTime() - now.getTime();
        const daysLeft = Math.ceil(msDiff / (1000 * 60 * 60 * 24));

        if (daysLeft < 0) {
          return { id: order.id, title: order.title, clientName: order.client.name, level: "OVERDUE", daysLeft };
        }
        if (daysLeft <= 1) {
          return { id: order.id, title: order.title, clientName: order.client.name, level: "DUE_TOMORROW", daysLeft };
        }
        if (daysLeft <= 3) {
          return { id: order.id, title: order.title, clientName: order.client.name, level: "DUE_SOON", daysLeft };
        }
        return null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 6);

    return NextResponse.json({
      totalOrders: orders.length,
      activeOrders: activeOrders.length,
      overdueOrders: overdueOrders.length,
      totalIncome,
      expectedIncome,
      upcomingDeadlines,
      deadlineAlerts
    });
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
}
