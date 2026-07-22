import React from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bell, BookOpen, Award, Megaphone, Users, FileText, Info,
  CheckCheck, Trash2, ArrowLeft, Loader2,
} from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/hooks/useNotifications";
import { Notification, NotificationType } from "@/types";
import { cn } from "@/lib/utils";

const TYPE_CONFIG: Record<NotificationType, { icon: React.ReactNode; label: string; color: string }> = {
  assignment: {
    icon: <BookOpen className="h-5 w-5" />,
    label: "Assignment",
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  grade: {
    icon: <Award className="h-5 w-5" />,
    label: "Grade",
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  announcement: {
    icon: <Megaphone className="h-5 w-5" />,
    label: "Announcement",
    color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  enrollment: {
    icon: <Users className="h-5 w-5" />,
    label: "Enrollment",
    color: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
  submission: {
    icon: <FileText className="h-5 w-5" />,
    label: "Submission",
    color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  },
  info: {
    icon: <Info className="h-5 w-5" />,
    label: "Info",
    color: "text-slate-400 bg-slate-500/10 border-slate-500/20",
  },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const Notifications: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllRead,
    deleteNotification,
  } = useNotifications(user?.id);

  const handleClick = (n: Notification) => {
    if (!n.read) markAsRead(n.id);
    if (n.action_url) navigate(n.action_url);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-950 text-slate-100">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <TopNav />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-3xl mx-auto space-y-6">

              {/* HEADER */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Bell className="h-6 w-6 text-primary" />
                    Notifications
                    {unreadCount > 0 && (
                      <Badge className="bg-primary text-slate-950 font-bold ml-1">
                        {unreadCount} new
                      </Badge>
                    )}
                  </h1>
                  <p className="text-sm text-slate-400 mt-1">
                    All activity alerts, announcements, and updates
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={markAllRead}
                      className="border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                    >
                      <CheckCheck className="h-4 w-4 mr-1.5" /> Mark all read
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate("/dashboard")}
                    className="border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" /> Back
                  </Button>
                </div>
              </div>

              {/* CONTENT */}
              {loading ? (
                <div className="flex items-center justify-center py-24">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                  <Bell className="h-16 w-16 mb-4 opacity-20" />
                  <p className="text-lg font-medium">No notifications yet</p>
                  <p className="text-sm mt-1">You're all caught up! New activity will appear here.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notifications.map((n) => {
                    const config = TYPE_CONFIG[n.type as NotificationType] || TYPE_CONFIG.info;

                    return (
                      <Card
                        key={n.id}
                        className={cn(
                          "flex items-start gap-4 p-4 cursor-pointer transition-all duration-200 group border",
                          !n.read
                            ? "bg-slate-900 border-slate-700 hover:border-slate-600"
                            : "bg-slate-900/50 border-slate-800 hover:border-slate-700"
                        )}
                        onClick={() => handleClick(n)}
                      >
                        {/* Type Icon */}
                        <div className={cn("p-2.5 rounded-xl border shrink-0", config.color)}>
                          {config.icon}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className={cn("text-sm font-semibold", !n.read ? "text-white" : "text-slate-300")}>
                                {n.title}
                              </p>
                              <Badge variant="outline" className="text-[10px] border-slate-700 text-slate-500 mt-0.5">
                                {config.label}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {!n.read && (
                                <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                              )}
                              <span className="text-[11px] text-slate-500">{timeAgo(n.created_at)}</span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{n.message}</p>
                          {n.action_url && (
                            <p className="text-[11px] text-primary mt-1.5 hover:underline">View details →</p>
                          )}
                        </div>

                        {/* Delete */}
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 p-1 text-slate-600 hover:text-rose-400 mt-0.5"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Notifications;
