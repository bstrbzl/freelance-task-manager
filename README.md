# Freelance Task Manager

Mini CRM web application for student freelancers.

## Project idea

Students often take freelance orders through Telegram, Instagram or WhatsApp and lose control over deadlines, payments, chats, client history and task status.

This application helps students manage:

- clients
- freelance orders
- deadlines
- small tasks inside each order
- expected and received income
- client rating

## Technologies

- Frontend: Next.js + React + Tailwind CSS
- Backend: Next.js Route Handlers
- Database: PostgreSQL
- ORM: Prisma
- Auth: custom login/register with JWT cookie

## Main features

- Login / Register
- Dashboard with statistics
- Clients CRUD
- Orders CRUD
- Change order status: NEW / IN_PROGRESS / COMPLETED / PAID
- Finance analytics
- Task Tracker
- Client rating

## How to run

### 1. Install dependencies

```bash
npm install
```

### 2. Create PostgreSQL database

Example database name:

```bash
freelance_task_manager
```

### 3. Create `.env`

Copy `.env.example` to `.env` and change database password:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/freelance_task_manager"
JWT_SECRET="change-this-secret-key-for-development"
```

### 4. Generate Prisma Client

```bash
npm run prisma:generate
```

### 5. Run migration

```bash
npx prisma migrate dev --name init
```

### 6. Optional: add demo data

```bash
npm run prisma:seed
```

Demo login:

```txt
student@example.com
12345678
```

### 7. Start project

```bash
npm run dev
```

If Next.js warns about multiple lockfiles, this project already sets `turbopack.root` in `next.config.ts` to keep workspace resolution stable.

Open:

```txt
http://localhost:3000
```

## Folder structure

```txt
Freelance-Task-Manager/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── clients/
│   │   ├── orders/
│   │   ├── tasks/
│   │   ├── dashboard/
│   │   └── finance/
│   ├── clients/
│   ├── dashboard/
│   ├── finance/
│   ├── login/
│   ├── orders/
│   ├── register/
│   ├── tasks/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── package.json
├── prisma.config.ts
└── README.md
```

## For defense

This project is strong for academic defense because it includes:

- real business problem
- roles concept
- CRUD operations
- database schema
- authentication
- analytics dashboard
- finance module
- client rating
- task tracker
- realistic demo data
