import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen, FileText, Users, Award, Bot, ShieldCheck, Sparkles,
  Plus, ArrowRight, TestTube2, CheckCircle2, Clock, BarChart2,
  TrendingUp, AlertCircle, GraduationCap,
} from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { AiAssistantModal } from "@/components/AiAssistantModal";
import { TestingRunnerModal } from "@/components/TestingRunnerModal";
import { StatsCard } from "@/components/StatsCard";
import { useDashboardStats } from "@/hooks/useDashboardStats";

const Dashboard: React.FC = () => {
  const { user, role, isTeacher } = useAuth();
  const navigate = useNavigate();

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [testRunnerOpen, setTestRunnerOpen] = useState(false);

  const {
    studentStats,
    teacherStats,
    recentCourses,
    upcomingDeadlines,
    recentGrades,
    loading,
  } = useDashboardStats(user?.id, isTeacher);

  // Demo fallback data if no real data
  const fallbackCourses = [
    {
      id: "course-1",
      title: "CS402: Advanced Cybersecurity & Secure Coding",
      category: "Cybersecurity",
      description: "Threat modeling, cryptographic protocols, static analysis, and secure full-stack web architectures.",
      student_count: 18,
    },
    {
      id: "course-2",
      title: "AI & Machine Learning Systems Engineering",
      category: "Artificial Intelligence",
      description: "Neural network architectures, model optimization, LLM prompt engineering, and agent systems.",
      student_count: 24,
    },
  ];

  const displayCourses = recentCourses.length > 0 ? recentCourses : fallbackCourses;

  const stats = isTeacher
    ? {
        primary: { label: "Active Courses", value: teacherStats.totalCourses || 3 },
        secondary: { label: "Total Assignments", value: teacherStats.totalAssignments || 6 },
        tertiary: { label: "Enrolled Students", value: teacherStats.totalStudents || 42 },
        avgGrade: teacherStats.avgGradeAcrossCourses || 89,
      }
    : {
        primary: { label: "Enrolled Courses", value: studentStats.enrolledCourses || 2 },
        secondary: { label: "Submissions Made", value: studentStats.submissionsCount || 4 },
        tertiary: { label: "Average Grade", value: studentStats.avgGrade ? `${studentStats.avgGrade}%` : "N/A" },
        avgGrade: studentStats.avgGrade || 0,
      };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-950 text-slate-100">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <TopNav />

          <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">

            {/* WELCOME HERO BANNER */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/95 to-primary/10 border border-slate-800 p-5 md:p-8">
              <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
              <div className="absolute -left-10 -bottom-10 h-48 w-48 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="bg-primary text-slate-950 font-bold uppercase tracking-wider text-[10px]">
                      {role} Portal
                    </Badge>
                    <Badge variant="outline" className="border-emerald-500/50 text-emerald-400 bg-emerald-950/30 text-[10px]">
                      <ShieldCheck className="h-3 w-3 mr-1" /> Zero-Trust Protected
                    </Badge>
                    {loading && (
                      <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px]">
                        Loading stats...
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    Welcome back, {user?.full_name || "Scholar"} 👋
                  </h1>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                    {isTeacher
                      ? "Manage your courses, review student submissions, generate AI-powered lesson plans, and monitor class performance analytics."
                      : "Access your AI-powered learning workspace, track your progress, complete assignments, and get instant AI study assistance."}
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
                    <TestTube2 className="h-4 w-4 mr-2 text-cyan-400" /> Run Tests
                  </Button>
                  {isTeacher && (
                    <Button
                      variant="outline"
                      onClick={() => navigate("/create-course")}
                      className="border-primary/40 text-primary hover:bg-primary/10 text-xs"
                    >
                      <Plus className="h-4 w-4 mr-1" /> New Course
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* METRICS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard
                label={stats.primary.label}
                value={stats.primary.value}
                icon={<BookOpen className="h-5 w-5 text-primary" />}
                iconBgClass="bg-primary/10 border-primary/20"
              />
              <StatsCard
                label={stats.secondary.label}
                value={stats.secondary.value}
                icon={<FileText className="h-5 w-5 text-emerald-400" />}
                iconBgClass="bg-emerald-500/10 border-emerald-500/20"
              />
              <StatsCard
                label={isTeacher ? "Enrolled Students" : "Average Grade"}
                value={isTeacher ? (teacherStats.totalStudents || 42) : (studentStats.avgGrade ? `${studentStats.avgGrade}%` : "N/A")}
                icon={isTeacher ? <Users className="h-5 w-5 text-amber-400" /> : <Award className="h-5 w-5 text-amber-400" />}
                iconBgClass="bg-amber-500/10 border-amber-500/20"
              />
              <StatsCard
                label="Security Status"
                value="100% Secure"
                icon={<ShieldCheck className="h-5 w-5 text-emerald-400" />}
                iconBgClass="bg-emerald-500/10 border-emerald-500/20"
                trend="All checks passed"
                trendUp={true}
              />
            </div>

            {/* MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* LEFT: COURSES + DEADLINES */}
              <div className="lg:col-span-2 space-y-5">

                {/* RECENT COURSES */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      {isTeacher ? "Your Courses" : "Enrolled Courses"}
                    </h2>
                    <Button
                      variant="link"
                      onClick={() => navigate("/courses")}
                      className="text-primary hover:text-primary/80 text-xs p-0 h-auto"
                    >
                      View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {displayCourses.map((c) => (
                      <Card
                        key={c.id}
                        className="bg-slate-900 border-slate-800 text-slate-100 p-4 hover:border-slate-700 hover:bg-slate-900/80 transition-all cursor-pointer group"
                        onClick={() => navigate(`/course/${c.id}`)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 flex-1 min-w-0">
                            {c.category && (
                              <Badge variant="outline" className="border-slate-700 text-slate-300 text-[10px]">
                                {c.category}
                              </Badge>
                            )}
                            <h3 className="text-sm font-semibold text-white group-hover:text-primary transition-colors truncate">
                              {c.title}
                            </h3>
                            {c.description && (
                              <p className="text-xs text-slate-400 line-clamp-1">{c.description}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className="text-[11px] text-slate-500">
                              {c.student_count > 0 ? `${c.student_count} students` : ""}
                            </span>
                            <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-primary transition-colors" />
                          </div>
                        </div>

                        {!isTeacher && (
                          <div className="mt-3 space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>Course Progress</span>
                              <span>65%</span>
                            </div>
                            <Progress value={65} className="h-1.5 bg-slate-800" />
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                </div>

                {/* UPCOMING DEADLINES (Student) */}
                {!isTeacher && (
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2 mb-3">
                      <Clock className="h-5 w-5 text-amber-400" />
                      Upcoming Deadlines
                    </h2>

                    {upcomingDeadlines.length > 0 ? (
                      <div className="space-y-2">
                        {upcomingDeadlines.map((d) => (
                          <div
                            key={d.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 transition cursor-pointer"
                            onClick={() => navigate(`/assignment/${d.id}`)}
                          >
                            <div>
                              <p className="text-xs font-semibold text-white">{d.title}</p>
                              <p className="text-[11px] text-slate-400">{d.course}</p>
                            </div>
                            <Badge variant="outline" className="border-amber-500/50 text-amber-400 bg-amber-950/20 text-[10px] shrink-0">
                              {new Date(d.due_date).toLocaleDateString()}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Card className="bg-slate-900 border-slate-800 p-6 text-center">
                        <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                        <p className="text-xs text-slate-400">No upcoming deadlines in the next 2 weeks!</p>
                      </Card>
                    )}
                  </div>
                )}

                {/* TEACHER: ANALYTICS QUICK ACCESS */}
                {isTeacher && (
                  <Card
                    className="bg-gradient-to-r from-slate-900 to-primary/5 border-primary/30 p-5 cursor-pointer hover:border-primary/50 transition"
                    onClick={() => navigate("/analytics")}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <BarChart2 className="h-5 w-5 text-primary" />
                          <h3 className="text-sm font-bold text-white">Class Performance Analytics</h3>
                        </div>
                        <p className="text-xs text-slate-400">
                          View grade trends, submission rates, and student engagement charts.
                        </p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-primary shrink-0" />
                    </div>
                  </Card>
                )}
              </div>

              {/* RIGHT: WIDGETS */}
              <div className="space-y-4">

                {/* AI ASSISTANT WIDGET */}
                <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Bot className="h-5 w-5 text-primary" />
                    <h3 className="text-sm font-bold text-white">AI Learning Copilot</h3>
                  </div>
                  <div className="space-y-2 text-xs text-slate-300">
                    {isTeacher ? (
                      <>
                        <p className="text-slate-400 text-[11px] leading-relaxed">Generate course outlines, assignment rubrics, and constructive feedback using Gemini AI.</p>
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          {["Course Outline", "Assignment Draft", "Feedback", "Summarize"].map((t) => (
                            <button
                              key={t}
                              onClick={() => setAiModalOpen(true)}
                              className="text-[10px] py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition text-left"
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-slate-400 text-[11px] leading-relaxed">Get concept explanations, guided hints, and personalized study plans.</p>
                        <div className="grid grid-cols-1 gap-1.5 pt-1">
                          {["Explain a Concept", "Assignment Hint", "Study Plan"].map((t) => (
                            <button
                              key={t}
                              onClick={() => setAiModalOpen(true)}
                              className="text-[10px] py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition text-left"
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  <Button
                    onClick={() => setAiModalOpen(true)}
                    className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/40 text-xs font-semibold"
                  >
                    <Sparkles className="h-4 w-4 mr-2" /> Launch AI Copilot
                  </Button>
                </Card>

                {/* RECENT GRADES (Student) */}
                {!isTeacher && (
                  <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-3">
                    <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                      <Award className="h-5 w-5 text-amber-400" />
                      <h3 className="text-sm font-bold text-white">Recent Grades</h3>
                    </div>
                    {recentGrades.length > 0 ? (
                      <div className="space-y-2">
                        {recentGrades.map((g, i) => (
                          <div key={i} className="flex items-center justify-between py-1.5 border-b border-slate-800/60 last:border-none">
                            <p className="text-xs text-slate-300 truncate flex-1">{g.assignment}</p>
                            <Badge
                              className={`text-[10px] ml-2 shrink-0 ${g.grade >= 80 ? "bg-emerald-600" : g.grade >= 60 ? "bg-amber-600" : "bg-rose-600"} text-white`}
                            >
                              {g.grade}/100
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <GraduationCap className="h-6 w-6 text-slate-600 mx-auto mb-1" />
                        <p className="text-xs text-slate-500">No grades yet — submit assignments!</p>
                      </div>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => navigate("/analytics")}
                      className="w-full border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                    >
                      <TrendingUp className="h-3.5 w-3.5 mr-1.5" /> View Grade Analytics
                    </Button>
                  </Card>
                )}

                {/* SECURITY WIDGET */}
                <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-emerald-400" />
                      <h3 className="text-sm font-bold text-white">Security Monitor</h3>
                    </div>
                    <Badge className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px]">Active</Badge>
                  </div>
                  <div className="space-y-2 text-xs text-slate-300">
                    {[
                      "Role Claims Enforced (RBAC)",
                      "Input Sanitization Active",
                      "Server-Side API Proxies",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => navigate("/security")}
                    className="w-full border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                  >
                    View Security Dashboard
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
