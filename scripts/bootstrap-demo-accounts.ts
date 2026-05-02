import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, OrderStatus } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set.");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

type DemoUser = {
  email: string;
  name: string;
};

const demoUsers: DemoUser[] = [
  { email: "aabzal141105@mail.ru", name: "Abzal Mail" },
  { email: "aadn0506@gmail.com", name: "Abzal Gmail" }
];

async function createDemoDataForUser(userId: number) {
  // Reset only this user's CRM data to keep script idempotent.
  await prisma.client.deleteMany({ where: { userId } });

  const companyA = await prisma.client.create({
    data: {
      userId,
      name: "Amina Studio",
      contact: "+7 777 100 10 10",
      telegram: "@amina_studio",
      rating: 5,
      notes: "Pays on time and gives clear tasks."
    }
  });

  const companyB = await prisma.client.create({
    data: {
      userId,
      name: "Tech Club KZ",
      contact: "contact@techclub.kz",
      instagram: "@techclubkz",
      rating: 4,
      notes: "Sometimes requests extra revisions."
    }
  });

  const companyC = await prisma.client.create({
    data: {
      userId,
      name: "EduMentor Hub",
      contact: "support@edumentor.kz",
      telegram: "@edumentor_hub",
      rating: 5,
      notes: "High budget and clear briefs."
    }
  });

  const companyD = await prisma.client.create({
    data: {
      userId,
      name: "Startup Sprint",
      contact: "+7 701 222 44 55",
      instagram: "@startup_sprint",
      rating: 3,
      notes: "Fast deadlines, frequent edits."
    }
  });

  await prisma.order.create({
    data: {
      userId,
      clientId: companyA.id,
      title: "Landing page redesign",
      description: "Create a modern responsive landing page for admissions campaign.",
      price: 85000,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4),
      status: OrderStatus.IN_PROGRESS,
      tasks: {
        create: [
          { title: "Prepare wireframes", completed: true },
          { title: "Implement React UI", completed: false },
          { title: "Send first demo", completed: false }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      userId,
      clientId: companyB.id,
      title: "Social media design pack",
      description: "Design 12 Instagram post templates.",
      price: 50000,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 8),
      status: OrderStatus.NEW,
      tasks: {
        create: [
          { title: "Collect references", completed: true },
          { title: "Design 6 templates", completed: false }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      userId,
      clientId: companyC.id,
      title: "LMS dashboard module",
      description: "Build admin analytics page for student progress.",
      price: 120000,
      deadline: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      status: OrderStatus.COMPLETED,
      tasks: {
        create: [
          { title: "Database query optimization", completed: true },
          { title: "Charts and widgets", completed: true },
          { title: "QA and final handoff", completed: true }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      userId,
      clientId: companyA.id,
      title: "Portfolio bug-fix sprint",
      description: "Fix responsive issues and improve loading speed.",
      price: 45000,
      deadline: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
      status: OrderStatus.PAID,
      tasks: {
        create: [
          { title: "Fix mobile menu", completed: true },
          { title: "Optimize assets", completed: true },
          { title: "Deploy production patch", completed: true }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      userId,
      clientId: companyD.id,
      title: "Pitch deck design",
      description: "Create 15-slide investor deck with brand visuals.",
      price: 70000,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1),
      status: OrderStatus.IN_PROGRESS,
      tasks: {
        create: [
          { title: "Collect brand materials", completed: true },
          { title: "Design first 8 slides", completed: false },
          { title: "Client revisions round 1", completed: false }
        ]
      }
    }
  });
}

async function main() {
  const passwordHash = await bcrypt.hash("12345678", 10);

  for (const demoUser of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: demoUser.email },
      update: {
        name: demoUser.name,
        password: passwordHash,
        emailVerifiedAt: new Date(),
        emailVerifyCodeHash: null,
        emailVerifyCodeExpiry: null,
        emailVerifyCodeAttempts: 0
      },
      create: {
        name: demoUser.name,
        email: demoUser.email,
        password: passwordHash,
        emailVerifiedAt: new Date(),
        emailVerifyCodeHash: null,
        emailVerifyCodeExpiry: null,
        emailVerifyCodeAttempts: 0
      }
    });

    await createDemoDataForUser(user.id);
    console.log(`Prepared demo account: ${demoUser.email}`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
    console.log("Done.");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
