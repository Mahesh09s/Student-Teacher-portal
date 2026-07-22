import React from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { SecurityDashboard } from "@/components/SecurityDashboard";

export const SecurityDashboardPage: React.FC = () => {
  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <TopNav />
        <main className="p-6 max-w-7xl w-full mx-auto space-y-6">
          <SecurityDashboard />
        </main>
      </div>
    </div>
  );
};

export default SecurityDashboardPage;
