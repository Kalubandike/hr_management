import React, { Suspense, useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import SidebarMob from "./SidebarMob";
import LoadingIndicator from "@/common/Loading";
import { Outlet } from "react-router";
import { CheckInactivityLogout } from "@/utils/checkInactivityLogout";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminLayout() {
  CheckInactivityLogout();
  const { loading } = useAuth();

  const isLoading = loading;

  if (isLoading) return <LoadingIndicator />;

  return (
    <SidebarProvider>
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar />
        <div className="relative flex flex-1 flex-col overflow-hidden h-full">
          {/* Mobile sidebar */}
          <SidebarMob />
          {/* Content */}
          <main className="overflow-hidden">
            <Suspense fallback={<LoadingIndicator />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
