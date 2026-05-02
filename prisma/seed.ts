import { PrismaClient, OrderStatus } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("12345678", 10);

  const user = await prisma.user.upsert({
    where: { email: "student@example.com" },
    update: {
      emailVerifiedAt: new Date(),
      emailVerifyCodeHash: null,
      emailVerifyCodeExpiry: null,
      emailVerifyCodeAttempts: 0
    },
    create: {
      name: "Student Freelancer",
      email: "student@example.com",
      password,
      emailVerifiedAt: new Date()
    }
  });

  const client1 = await prisma.client.create({
    data: {
      name: "Amina Studio",
      contact: "+7 777 111 22 33",
      telegram: "@amina_studio",
      rating: 5,
      notes: "Pays on time, gives clear tasks.",
      userId: user.id
    }
  });

  const client2 = await prisma.client.create({
    data: {
      name: "Tech Club",
      instagram: "@techclub",
      rating: 4,
      notes: "Often asks for edits.",
      userId: user.id
    }
  });

  await prisma.order.create({
    data: {
      title: "Landing page for course",
      price: 85000,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
      status: OrderStatus.IN_PROGRESS,
      description: "Create responsive landing page with contact form.",
      userId: user.id,
      clientId: client1.id,
      tasks: {
        create: [
          { title: "Create design mockup", completed: true },
          { title: "Build frontend" },
          { title: "Send preview to client" }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      title: "Instagram post design pack",
      price: 30000,
      deadline: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      status: OrderStatus.NEW,
      description: "10 social media post designs.",
      userId: user.id,
      clientId: client2.id,
      tasks: {
        create: [
          { title: "Collect references" },
          { title: "Prepare first 3 posts" }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      title: "Portfolio website fixes",
      price: 45000,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10),
      status: OrderStatus.PAID,
      description: "Fix layout bugs and improve mobile version.",
      userId: user.id,
      clientId: client1.id,
      tasks: {
        create: [
          { title: "Fix mobile menu", completed: true },
          { title: "Optimize images", completed: true }
        ]
      }
    }
  });
}

main()
  .then(async () => {
    console.log("Seed completed.");
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
