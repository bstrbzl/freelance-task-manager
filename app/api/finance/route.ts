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

    const expectedPayment = orders
      .filter((order) => order.status !== "PAID")
      .reduce((sum, order) => sum + order.price, 0);

    const receivedPayment = orders
      .filter((order) => order.status === "PAID")
      .reduce((sum, order) => sum + order.price, 0);

    const monthlyMap = new Map<string, number>();

    for (const order of orders.filter((item) => item.status === "PAID")) {
      const key = `${order.updatedAt.getFullYear()}-${String(order.updatedAt.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + order.price);
    }

    const byClient = new Map<string, number>();

    for (const order of orders) {
      byClient.set(order.client.name, (byClient.get(order.client.name) || 0) + order.price);
    }

    return NextResponse.json({
      expectedPayment,
      receivedPayment,
      monthlyStats: Array.from(monthlyMap.entries()).map(([month, total]) => ({ month, total })),
      profitableClients: Array.from(byClient.entries())
        .map(([client, total]) => ({ client, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)
    });
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
}
