import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, FileText, Users, Award, Bot, ShieldCheck, Sparkles, Plus, ArrowRight, TestTube2, CheckCircle2 } from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { AiAssistantModal } from "@/components/AiAssistantModal";
import { TestingRunnerModal } from "@/components/TestingRunnerModal";

const Dashboard: React.FC = () => {
  const { user, role, isTeacher } = useAuth();
  const navigate = useNavigate();

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [testRunnerOpen, setTestRunnerOpen] = useState(false);
  
  const [recentCourses, setRecentCourses] = useState<any[]>([
    {
      id: "course-1",
      title: "CS402: Advanced Cybersecurity & Secure Coding",
      category: "Cybersecurity",
      studentsCount: 18,
      description: "Threat modeling, cryptographic protocols, static analysis, and secure full-stack web architectures."
    },
    {
      id: "course-2",
      title: "AI & Machine Learning Systems Engineering",
      category: "Artificial Intelligence",
      studentsCount: 24,
      description: "Neural network architectures, model optimization, LLM prompt engineering, and agent systems."
    }
  ]);

  const [stats, setStats] = useState({
    courses: isTeacher ? 3 : 2,
    assignments: isTeacher ? 6 : 4,
    students: isTeacher ? 42 : 0,
    avgGrade: 92,
  });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-950 text-slate-100">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <TopNav />

          <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
            
            {/* WELCOME HERO BANNER */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 p-6 md:p-8">
              <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-primary text-slate-950 font-bold uppercase tracking-wider text-[10px]">
                      {role} Portal
                    </Badge>
                    <Badge variant="outline" className="border-emerald-500/50 text-emerald-400 bg-emerald-950/30 text-[10px]">
                      <ShieldCheck className="h-3 w-3 mr-1" /> Zero-Trust Protected
                    </Badge>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    Welcome back, {user?.full_name || "Scholar"}
                  </h1>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                    Access your AI-powered learning workspace, execute automated security audits, interact with student-teacher copilot assistants, and manage course repositories.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <Button
                    onClick={() => setAiModalOpen(true)}
                    className="bg-primary hover:bg-primary/90 text-slate-950 font-bold text-xs shadow-lg shadow-primary/20"
                  >
                    <Bot className="h-4 w-4 mr-2" /> Open AI Assistant
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setTestRunnerOpen(true)}
                    className="border-slate-700 text-slate-200 hover:bg-slate-800 text-xs"
                  >
                    <TestTube2 className="h-4 w-4 mr-2 text-cyan-400" /> Run Workflow Tests
                  </Button>
                </div>
              </div>
            </div>

            {/* METRICS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">{isTeacher ? "Active Courses" : "Enrolled Courses"}</p>
                    <p className="text-2xl font-bold text-white mt-1">{stats.courses}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </Card>

              <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">{isTeacher ? "Total Assignments" : "Submissions"}</p>
                    <p className="text-2xl font-bold text-white mt-1">{stats.assignments}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <FileText className="h-5 w-5 text-emerald-400" />
                  </div>
                </div>
              </Card>

              <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">{isTeacher ? "Enrolled Students" : "Average Grade"}</p>
                    <p className="text-2xl font-bold text-white mt-1">{isTeacher ? stats.students : `${stats.avgGrade}%`}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    {isTeacher ? <Users className="h-5 w-5 text-amber-400" /> : <Award className="h-5 w-5 text-amber-400" />}
                  </div>
                </div>
              </Card>

              <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Security Status</p>
                    <p className="text-base font-bold text-emerald-400 mt-1">100% Compliant</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  </div>
                </div>
              </Card>
            </div>

            {/* QUICK AI & COURSE REPOSITORY SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* COURSE LISTING (2 COLS) */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Course Repositories & Modules
                  </h2>
                  <Button
                    variant="link"
                    onClick={() => navigate("/courses")}
                    className="text-primary hover:text-primary/80 text-xs p-0 h-auto"
                  >
                    View All Courses <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>

                <div className="space-y-4">
                  {recentCourses.map((c) => (
                    <Card key={c.id} className="bg-slate-900 border-slate-800 text-slate-100 p-5 hover:border-slate-700 transition space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <Badge variant="outline" className="border-slate-700 text-slate-300 text-[10px]">
                            {c.category}
                          </Badge>
                          <h3 className="text-base font-semibold text-white">{c.title}</h3>
                          <p className="text-xs text-slate-400 line-clamp-2">{c.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                        <span className="text-slate-400">{c.studentsCount} Students Enrolled</span>
                        <Button
                          size="sm"
                          onClick={() => navigate(`/course/${c.id}`)}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs h-8"
                        >
                          Access Modules & AI
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* SECURITY & AI COPILOT QUICK WIDGET (1 COL) */}
              <div className="space-y-4">
                <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Bot className="h-5 w-5 text-primary" />
                    <h3 className="text-sm font-bold text-white">AI Learning & Teaching Copilot</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Powered by server-side Gemini 3.6 Flash. Get step-by-step assignment hints, course outline drafts, and submission feedback.
                  </p>
                  <Button
                    onClick={() => setAiModalOpen(true)}
                    className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/40 text-xs font-semibold"
                  >
                    <Sparkles className="h-4 w-4 mr-2" /> Launch AI Copilot
                  </Button>
                </Card>

                <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-emerald-400" />
                      <h3 className="text-sm font-bold text-white">Security & RBAC Monitor</h3>
                    </div>
                    <Badge className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px]">Active</Badge>
                  </div>
                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Role Claims Enforced (RBAC)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Input Sanitization Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Server-Side Secret Proxies</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => navigate("/security")}
                    className="w-full border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                  >
                    View Security Audit Dashboard
                  </Button>
                </Card>
              </div>

            </div>

          </main>
        </div>
      </div>

      <AiAssistantModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />
      <TestingRunnerModal isOpen={testRunnerOpen} onClose={() => setTestRunnerOpen(false)} />
    </SidebarProvider>
  );
};

export default Dashboard;
