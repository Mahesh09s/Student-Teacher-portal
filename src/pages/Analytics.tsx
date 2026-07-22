import React from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart2, TrendingUp, PieChart, ArrowLeft, Loader2 } from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { useAnalytics } from "@/hooks/useAnalytics";
import { GradeTrendChart, CourseEngagementChart, SubmissionPieChart } from "@/components/AnalyticsCharts";
import { StatsCard } from "@/components/StatsCard";
import { Award, BookOpen, FileText, Users } from "lucide-react";

const Analytics: React.FC = () => {
  const navigate = useNavigate();
  const { user, isTeacher } = useAuth();
  const { gradeTrend, courseEngagement, submissionRate, loading } = useAnalytics(user?.id, isTeacher);

  // Compute summary stats from chart data
  const avgGrade = gradeTrend.length > 0
    ? Math.round(gradeTrend.reduce((sum, p) => sum + p.grade, 0) / gradeTrend.length)
    : 0;

  const topGrade = gradeTrend.length > 0
    ? Math.max(...gradeTrend.map((p) => p.grade))
    : 0;

  const totalSubmissions = submissionRate.reduce((a, b) => a + b.value, 0);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-950 text-slate-100">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <TopNav />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

              {/* HEADER */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <BarChart2 className="h-6 w-6 text-primary" />
                    {isTeacher ? "Class Analytics" : "Learning Analytics"}
                  </h1>
                  <p className="text-sm text-slate-400 mt-1">
                    {isTeacher
                      ? "Course engagement, grade distribution, and student performance insights"
                      : "Your grade trends, assignment history, and progress overview"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-primary/40 text-primary text-xs">
                    Live Data
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/dashboard")}
                    className="border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" /> Dashboard
                  </Button>
                </div>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-24">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                </div>
              ) : (
                <>
                  {/* SUMMARY METRICS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatsCard
                      label="Average Grade"
                      value={avgGrade > 0 ? `${avgGrade}%` : "N/A"}
                      icon={<Award className="h-5 w-5 text-primary" />}
                      iconBgClass="bg-primary/10 border-primary/20"
                      trend={avgGrade >= 80 ? "Above average" : "Keep improving"}
                      trendUp={avgGrade >= 80}
                    />
                    <StatsCard
                      label={isTeacher ? "Courses Tracked" : "Top Grade"}
                      value={isTeacher ? courseEngagement.length : (topGrade > 0 ? `${topGrade}%` : "N/A")}
                      icon={isTeacher ? <BookOpen className="h-5 w-5 text-emerald-400" /> : <TrendingUp className="h-5 w-5 text-emerald-400" />}
                      iconBgClass="bg-emerald-500/10 border-emerald-500/20"
                    />
                    <StatsCard
                      label={isTeacher ? "Total Submissions" : "Grade Points"}
                      value={totalSubmissions || 0}
                      icon={<FileText className="h-5 w-5 text-amber-400" />}
                      iconBgClass="bg-amber-500/10 border-amber-500/20"
                    />
                    <StatsCard
                      label="Data Points"
                      value={gradeTrend.length}
                      icon={<BarChart2 className="h-5 w-5 text-cyan-400" />}
                      iconBgClass="bg-cyan-500/10 border-cyan-500/20"
                    />
                  </div>

                  {/* CHARTS ROW 1 */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Grade Trend Chart */}
                    <Card className="bg-slate-900 border-slate-800 text-slate-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-primary" />
                          Grade Trend Over Time
                        </CardTitle>
                        <p className="text-xs text-slate-400">
                          {isTeacher ? "Grades across all courses" : "Your grade history on graded assignments"}
                        </p>
                      </CardHeader>
                      <CardContent className="pt-2">
                        <GradeTrendChart data={gradeTrend} />
                      </CardContent>
                    </Card>

                    {/* Submission Rate Pie */}
                    <Card className="bg-slate-900 border-slate-800 text-slate-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <PieChart className="h-5 w-5 text-amber-400" />
                          {isTeacher ? "Graded vs Ungraded" : "Submission Completion"}
                        </CardTitle>
                        <p className="text-xs text-slate-400">
                          {isTeacher ? "Grading coverage overview" : "Submitted vs pending assignments"}
                        </p>
                      </CardHeader>
                      <CardContent className="pt-2 flex items-center justify-center">
                        <SubmissionPieChart data={submissionRate} />
                      </CardContent>
                    </Card>
                  </div>

                  {/* CHARTS ROW 2 */}
                  {isTeacher && courseEngagement.length > 0 && (
                    <Card className="bg-slate-900 border-slate-800 text-slate-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <BarChart2 className="h-5 w-5 text-emerald-400" />
                          Course Engagement by Course
                        </CardTitle>
                        <p className="text-xs text-slate-400">
                          Number of submissions and average grade per course
                        </p>
                      </CardHeader>
                      <CardContent className="pt-2">
                        <CourseEngagementChart data={courseEngagement} />
                      </CardContent>
                    </Card>
                  )}

                  {/* STUDENT: GRADE HISTORY TABLE */}
                  {!isTeacher && gradeTrend.length > 0 && (
                    <Card className="bg-slate-900 border-slate-800 text-slate-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Award className="h-5 w-5 text-amber-400" />
                          Assignment Grade History
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-2">
                        <div className="space-y-2">
                          {gradeTrend.map((point, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-950 border border-slate-800"
                            >
                              <div>
                                <p className="text-xs font-medium text-slate-200">{point.assignment}</p>
                                <p className="text-[11px] text-slate-500">{point.date}</p>
                              </div>
                              <Badge
                                className={`text-xs ${
                                  point.grade >= 80
                                    ? "bg-emerald-600 text-white"
                                    : point.grade >= 60
                                    ? "bg-amber-600 text-white"
                                    : "bg-rose-600 text-white"
                                }`}
                              >
                                {point.grade}/100
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* EMPTY STATE */}
                  {gradeTrend.length === 0 && courseEngagement.length === 0 && (
                    <Card className="bg-slate-900 border-slate-800 p-12 text-center">
                      <BarChart2 className="h-16 w-16 text-slate-700 mx-auto mb-4" />
                      <p className="text-slate-400 font-medium">No analytics data yet</p>
                      <p className="text-slate-500 text-sm mt-1">
                        {isTeacher
                          ? "Create courses and grade assignments to see data here."
                          : "Complete and submit assignments to see your grade analytics."}
                      </p>
                      <Button
                        className="mt-5 bg-primary text-slate-950 font-bold"
                        onClick={() => navigate("/courses")}
                      >
                        {isTeacher ? "Create a Course" : "Explore Courses"}
                      </Button>
                    </Card>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Analytics;
