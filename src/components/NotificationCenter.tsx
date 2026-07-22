import React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, BookOpen, Award, Megaphone, Users, FileText, Info, Check, CheckCheck, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Notification, NotificationType } from "@/types";
import { cn } from "@/lib/utils";

interface NotificationCenterProps {
  notifications: Notification[];
  unreadCount: number;
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
}

const typeIcon: Record<NotificationType, React.ReactNode> = {
  assignment: <BookOpen className="h-4 w-4 text-amber-400" />,
  grade: <Award className="h-4 w-4 text-emerald-400" />,
  announcement: <Megaphone className="h-4 w-4 text-blue-400" />,
  enrollment: <Users className="h-4 w-4 text-purple-400" />,
  submission: <FileText className="h-4 w-4 text-cyan-400" />,
  info: <Info className="h-4 w-4 text-slate-400" />,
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

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllRead,
  onDelete,
}) => {
  const navigate = useNavigate();
  const recent = notifications.slice(0, 8);

  const handleNotificationClick = (n: Notification) => {
    if (!n.read) onMarkAsRead(n.id);
    if (n.action_url) navigate(n.action_url);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          id="notification-bell"
          className="relative text-slate-300 hover:text-white hover:bg-slate-800 h-9 w-9"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-80 p-0 bg-slate-900 border-slate-800 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-white">Notifications</span>
            {unreadCount > 0 && (
              <Badge className="bg-primary text-slate-950 text-[10px] h-4 px-1.5 font-bold">
                {unreadCount}
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMarkAllRead}
              className="text-[11px] text-slate-400 hover:text-white h-6 px-2"
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Notification list */}
        <div className="max-h-[380px] overflow-y-auto">
          {recent.length === 0 ? (
            <div className="py-10 text-center text-slate-500 text-xs">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
              No notifications yet
            </div>
          ) : (
            recent.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "flex items-start gap-3 px-4 py-3 border-b border-slate-800/60 cursor-pointer group transition-colors",
                  !n.read ? "bg-slate-800/40 hover:bg-slate-800/70" : "hover:bg-slate-800/30"
                )}
                onClick={() => handleNotificationClick(n)}
              >
                <div className={cn(
                  "mt-0.5 p-1.5 rounded-lg shrink-0",
                  !n.read ? "bg-primary/10" : "bg-slate-800"
                )}>
                  {typeIcon[n.type as NotificationType] || typeIcon.info}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <p className={cn(
                      "text-xs font-semibold leading-tight truncate",
                      !n.read ? "text-white" : "text-slate-300"
                    )}>
                      {n.title}
                    </p>
                    <span className="text-[10px] text-slate-500 shrink-0">{timeAgo(n.created_at)}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                    {n.message}
                  </p>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(n.id); }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1 p-0.5 text-slate-600 hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="px-4 py-2.5 border-t border-slate-800">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/notifications")}
              className="w-full text-xs text-slate-400 hover:text-white"
            >
              View all notifications
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
