"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Home,
  Users,
  Clock,
  User,
  LogOut,
  Menu,
  Share2Icon,
  ChevronLeft,
  X,
} from "lucide-react";
import { LogoutDialog } from "./users/LogoutDialog";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Groups", href: "/dashboard/groups", icon: Users },
    { name: "Activity Log", href: "/dashboard/activity-log", icon: Clock },
    { name: "Profile", href: "/dashboard/profile", icon: User },

  ];

  return (
    <>
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(true)}
          aria-label="Open sidebar"
        >
          <Menu className="h-6 w-6 text-purple-700" />
        </Button>
      </div>

      <aside
        className={cn(
          "fixed top-0 left-0 h-full bg-purple-800 text-white p-4 flex flex-col justify-between transition-all duration-300 z-50",
          collapsed ? "w-16" : "w-64",
          "md:translate-x-0",
          isOpen
            ? "translate-x-0 shadow-lg"
            : "-translate-x-full md:translate-x-0"
        )}
        style={{ transitionProperty: "transform, width" }}
      >
        <div className="md:hidden flex justify-end mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            aria-label="Close sidebar"
            className="text-white"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>

        <div className="hidden md:flex items-center justify-between mb-8">
          {!collapsed && (
            <div className="text-2xl font-bold flex items-center gap-2">
              <Share2Icon />
              Vibhaajan
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="text-white"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <Menu className="h-6 w-6" />
            ) : (
              <ChevronLeft className="h-6 w-6" />
            )}
          </Button>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md hover:bg-purple-900 transition",
                collapsed ? "justify-center" : "justify-start"
              )}
              onClick={() => setIsOpen(false)}
            >
              <item.icon
                className={cn(
                  collapsed ? "h-6 w-6" : "h-6 w-6",
                  "flex-shrink-0"
                )}
              />
              {!collapsed && item.name}
            </Link>
          ))}
        </nav>

        <div>
          <Button
            variant="destructive"
            asChild
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md hover:bg-purple-900 transition w-full",
              collapsed ? "justify-center" : "justify-start"
            )}
          >
            <div className="flex items-center gap-3">
              <LogOut className="h-6 w-6" />
              {!collapsed && <LogoutDialog />}
            </div>
          </Button>
        </div>
      </aside>
    </>
  );
}
