import React, { useState } from "react";
import { MessageSquare, ShieldCheck, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { AiAssistantModal } from "@/components/AiAssistantModal";
import { NotificationCenter } from "@/components/NotificationCenter";
import { useNotifications } from "@/hooks/useNotifications";

interface TopNavProps {
  userName?: string;
  role?: string;
}

export function TopNav({ userName: propsName, role: propsRole }: TopNavProps) {
  const navigate = useNavigate();
  const { user, role: authRole } = useAuth();
  const [aiOpen, setAiOpen] = useState(false);

  const displayName = propsName || user?.full_name || user?.email?.split("@")[0] || "User";
  const displayRole = propsRole || authRole || "student";

  // Notifications — will gracefully return empty if table doesn't exist yet
  const { notifications, unreadCount, markAsRead, markAllRead, deleteNotification } =
    useNotifications(user?.id);

  return (
    <>
      <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md flex items-center px-4 justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <SidebarTrigger className="text-slate-300 hover:text-white" />

          <div className="hidden sm:flex items-center gap-2">
            <span className="text-sm font-medium text-slate-200">
              Welcome, <strong className="text-white">{displayName}</strong>
            </span>
            <Badge className={displayRole === "teacher" ? "bg-emerald-600 text-white" : "bg-primary text-slate-950 font-semibold"}>
              {displayRole.toUpperCase()}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* AI Tutor Button */}
          <Button
            size="sm"
            onClick={() => setAiOpen(true)}
            className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 text-xs flex items-center gap-1.5"
            id="topnav-ai-button"
          >
            <Bot className="h-4 w-4" />
            <span className="hidden md:inline">AI Tutor</span>
          </Button>

          {/* Security */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/security")}
            className="text-slate-300 hover:text-white hover:bg-slate-800 text-xs flex items-center gap-1.5"
            id="topnav-security-button"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="hidden md:inline">Security</span>
          </Button>

          {/* Discussions */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/discussions")}
            className="text-slate-300 hover:text-white hover:bg-slate-800 h-9 w-9"
            id="topnav-discussions-button"
          >
            <MessageSquare className="h-4 w-4" />
          </Button>

          {/* Profile */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/profile")}
            className="text-slate-300 hover:text-white hover:bg-slate-800 h-9 w-9"
            id="topnav-profile-button"
          >
            <User className="h-4 w-4" />
          </Button>

          {/* Notification Bell */}
          <NotificationCenter
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkAsRead={markAsRead}
            onMarkAllRead={markAllRead}
            onDelete={deleteNotification}
          />
        </div>
      </header>

      <AiAssistantModal isOpen={aiOpen} onClose={() => setAiOpen(false)} />
    </>
  );
}
