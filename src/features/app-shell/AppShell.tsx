"use client";

import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import Sidebar from "./components/sidebar";
import Topbar from "./components/topbar";
import AuthGuard from "./guards/AuthGuard";

export default function AppShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AuthGuard>
      <div className={cn("fixed inset-0 flex h-screen overflow-hidden", className)}>
        <Sidebar />
        <div className="flex min-h-0 flex-1 min-w-0 flex-col">
          <Topbar />
          <Toaster />
          <main className="min-h-0 flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-[#18191f] custom-scrollbar pt-4">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
