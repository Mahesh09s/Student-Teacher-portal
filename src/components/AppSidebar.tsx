import React, { useState } from "react";
import { GraduationCap, Home, BookOpen, FileText, Award, MessageSquare, Settings, LogOut, ShieldCheck, Bot, TestTube2, UserCheck, Sparkles, BarChart2, User } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { AiAssistantModal } from "@/components/AiAssistantModal";
import { TestingRunnerModal } from "@/components/TestingRunnerModal";
import { toast } from "sonner";

interface AppSidebarProps {
  role?: string;
}

export function AppSidebar({ role: propsRole }: AppSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const navigate = useNavigate();
  const { user, role: authRole, isTeacher, loginAsDemo, signOut } = useAuth();

  const currentRole = propsRole || authRole || "student";

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [testModalOpen, setTestModalOpen] = useState(false);

  const teacherMenuItems = [
    { title: "Dashboard", url: "/dashboard", icon: Home },
    { title: "Courses", url: "/courses", icon: BookOpen },
    { title: "Create Course", url: "/create-course", icon: Sparkles },
    { title: "Discussions", url: "/discussions", icon: MessageSquare },
    { title: "Analytics", url: "/analytics", icon: BarChart2 },
    { title: "Security & Audit", url: "/security", icon: ShieldCheck },
  ];

  const studentMenuItems = [
    { title: "Dashboard", url: "/dashboard", icon: Home },
    { title: "Explore Courses", url: "/courses", icon: BookOpen },
    { title: "My Courses", url: "/my-courses", icon: BookOpen },
    { title: "Discussions", url: "/discussions", icon: MessageSquare },
    { title: "Analytics", url: "/analytics", icon: BarChart2 },
    { title: "Security & Audit", url: "/security", icon: ShieldCheck },
  ];

  const menuItems = currentRole === "teacher" ? teacherMenuItems : studentMenuItems;

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  const toggleRoleDemo = () => {
    const targetRole = currentRole === "teacher" ? "student" : "teacher";
    loginAsDemo(targetRole as "student" | "teacher");
    toast.info(`Switched role session to ${targetRole.toUpperCase()}`);
  };

  return (
    <>
      <Sidebar className={collapsed ? "w-14" : "w-64"} collapsible="icon">
        <SidebarContent>
          {/* Logo */}
          <div className="p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-7 w-7 text-primary shrink-0" />
              {!collapsed && (
                <div>
                  <span className="text-sm font-bold text-slate-100 block leading-tight">TechLearn AI</span>
                  <span className="text-[10px] text-emerald-400 font-medium">Secure Portal</span>
                </div>
              )}
            </div>
          </div>

          {/* Role Switch Card */}
          {!collapsed && (
            <div className="px-3 pt-3 pb-1">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-400">Current Role:</span>
                  <Badge className={currentRole === "teacher" ? "bg-emerald-600 text-white" : "bg-primary text-slate-950 font-bold"}>
                    {currentRole.toUpperCase()}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleRoleDemo}
                  className="w-full h-7 text-[11px] border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  <UserCheck className="h-3 w-3 mr-1" /> Switch to {currentRole === "teacher" ? "Student" : "Teacher"}
                </Button>
              </div>
            </div>
          )}

          {/* Navigation */}
          <SidebarGroup>
            <SidebarGroupLabel>{!collapsed && "Navigation"}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={({ isActive }) =>
                          isActive
                            ? "bg-primary/15 text-primary font-semibold border-l-2 border-primary"
                            : "hover:bg-slate-800/60 text-slate-300"
                        }
                      >
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Profile Link */}
          <SidebarGroup>
            <SidebarGroupLabel>{!collapsed && "Account"}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to="/profile"
                      className={({ isActive }) =>
                        isActive
                          ? "bg-primary/15 text-primary font-semibold border-l-2 border-primary"
                          : "hover:bg-slate-800/60 text-slate-300"
                      }
                    >
                      <User className="h-4 w-4" />
                      {!collapsed && <span>Profile</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* AI & Testing Tools */}
          <SidebarGroup>
            <SidebarGroupLabel>{!collapsed && "AI & Testing Tools"}</SidebarGroupLabel>
            <SidebarGroupContent className="px-2 space-y-1">
              <Button
                onClick={() => setAiModalOpen(true)}
                className="w-full justify-start h-9 text-xs bg-gradient-to-r from-primary/20 to-emerald-500/20 border border-primary/40 text-primary-foreground hover:border-primary"
              >
                <Bot className="h-4 w-4 mr-2 text-primary" />
                {!collapsed && <span>AI Assistant</span>}
              </Button>
              <Button
                variant="outline"
                onClick={() => setTestModalOpen(true)}
                className="w-full justify-start h-9 text-xs border-slate-800 text-slate-300 hover:bg-slate-800"
              >
                <TestTube2 className="h-4 w-4 mr-2 text-cyan-400" />
                {!collapsed && <span>Run Test Suite</span>}
              </Button>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleSignOut} className="text-slate-400 hover:text-rose-400">
                <LogOut className="h-4 w-4" />
                {!collapsed && <span>Sign Out</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <AiAssistantModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />
      <TestingRunnerModal isOpen={testModalOpen} onClose={() => setTestModalOpen(false)} />
    </>
  );
}
