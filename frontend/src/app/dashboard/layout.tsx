"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import "../globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
          <main
            className={`flex-1 transition-all duration-300 ${
              collapsed ? "ml-16" : "ml-64"
            }`}
          >
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
