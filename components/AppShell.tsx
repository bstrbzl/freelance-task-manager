import Navbar from "./Navbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <Navbar />
      <main className="mx-auto min-h-screen max-w-[1600px] px-5 py-6 lg:ml-72 lg:px-10 lg:py-8">
        {children}
      </main>
    </div>
  );
}
