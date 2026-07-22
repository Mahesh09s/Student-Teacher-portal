import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { BookOpen, Clock, User, Plus, Search, CheckCircle2, ArrowRight, Users } from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { Course } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  Cybersecurity: "border-rose-500/40 text-rose-400 bg-rose-950/20",
  "Artificial Intelligence": "border-violet-500/40 text-violet-400 bg-violet-950/20",
  "Machine Learning": "border-violet-500/40 text-violet-400 bg-violet-950/20",
  Programming: "border-cyan-500/40 text-cyan-400 bg-cyan-950/20",
  Mathematics: "border-amber-500/40 text-amber-400 bg-amber-950/20",
  General: "border-slate-500/40 text-slate-400 bg-slate-800/40",
};

const getCategoryStyle = (cat: string | null) =>
  CATEGORY_COLORS[cat || "General"] || CATEGORY_COLORS["General"];

const Courses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user, role, isTeacher } = useAuth();

  useEffect(() => {
    fetchCourses();
  }, [user?.id]);

  const fetchCourses = async () => {
    try {
      const { data: coursesData, error } = await supabase
        .from("courses")
        .select(`
          *,
          profiles!courses_teacher_id_fkey(full_name)
        `)
        .order("created_at", { ascending: false });

      if (error) {
        // Fallback demo data if DB isn't connected
        setCourses([
          {
            id: "course-1", title: "CS402: Advanced Cybersecurity & Secure Coding",
            description: "Comprehensive module on threat modeling, cryptographic protocols, static code analysis, and secure full-stack web architectures.",
            duration: "12 Weeks", category: "Cybersecurity", teacher_id: "t1",
            created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
            profiles: { full_name: "Prof. Mahesh Seerla" }, student_count: 18,
          },
          {
            id: "course-2", title: "AI & Machine Learning Systems Engineering",
            description: "Neural network architectures, model optimization, LLM prompt engineering, and AI agent design patterns.",
            duration: "10 Weeks", category: "Artificial Intelligence", teacher_id: "t1",
            created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
            profiles: { full_name: "Prof. Mahesh Seerla" }, student_count: 24,
          },
          {
            id: "course-3", title: "Full-Stack Web Development with TypeScript",
            description: "React, Node.js, PostgreSQL, Supabase, and production deployment with CI/CD pipelines.",
            duration: "14 Weeks", category: "Programming", teacher_id: "t1",
            created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
            profiles: { full_name: "Prof. Mahesh Seerla" }, student_count: 31,
          },
        ]);
        setLoading(false);
        return;
      }

      setCourses((coursesData || []) as unknown as Course[]);

      // Fetch enrollments if user is logged in
      if (user?.id) {
        const { data: enrollmentsData } = await supabase
          .from("enrollments")
          .select("course_id")
          .eq("student_id", user.id);
        setEnrolledCourseIds(enrollmentsData?.map((e) => e.course_id) || []);
      }
    } catch (error) {
      console.error("Failed to load courses:", error);
      toast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId: string) => {
    if (!user?.id) {
      toast.error("Please sign in to enroll.");
      return;
    }
    if (isTeacher) {
      toast.info("Teachers cannot enroll in courses.");
      return;
    }

    try {
      const { error } = await supabase
        .from("enrollments")
        .insert({ course_id: courseId, student_id: user.id });

      if (error) {
        if (error.code === "23505") {
          toast.info("Already enrolled in this course.");
          return;
        }
        toast.error(error.message);
        return;
      }

      toast.success("Successfully enrolled! 🎉");
      setEnrolledCourseIds((prev) => [...prev, courseId]);
    } catch {
      toast.error("Enrollment failed. Please try again.");
    }
  };

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.category || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-950 text-slate-100">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <TopNav />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

              {/* PAGE HEADER */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <BookOpen className="h-6 w-6 text-primary" />
                    {isTeacher ? "Course Management" : "Explore Courses"}
                  </h1>
                  <p className="text-sm text-slate-400 mt-1">
                    {isTeacher
                      ? `You have ${courses.length} course${courses.length !== 1 ? "s" : ""} published`
                      : `${filteredCourses.length} courses available — enroll and start learning`}
                  </p>
                </div>
                {isTeacher && (
                  <Button
                    onClick={() => navigate("/create-course")}
                    className="bg-primary hover:bg-primary/90 text-slate-950 font-bold text-sm shrink-0"
                  >
                    <Plus className="h-4 w-4 mr-2" /> Create New Course
                  </Button>
                )}
              </div>

              {/* SEARCH BAR */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search by course title, topic, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-900 border-slate-800 text-slate-200 focus-visible:ring-primary placeholder:text-slate-500"
                  id="course-search"
                />
              </div>

              {/* LOADING */}
              {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-64 rounded-xl bg-slate-900 border border-slate-800 animate-pulse" />
                  ))}
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                  <BookOpen className="h-16 w-16 mb-4 opacity-20" />
                  <p className="text-lg font-medium">No courses found</p>
                  <p className="text-sm mt-1">
                    {searchQuery ? "Try a different search term." : "No courses have been created yet."}
                  </p>
                  {isTeacher && !searchQuery && (
                    <Button
                      onClick={() => navigate("/create-course")}
                      className="mt-5 bg-primary text-slate-950 font-bold"
                    >
                      <Plus className="h-4 w-4 mr-2" /> Create Your First Course
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCourses.map((course) => {
                    const isEnrolled = enrolledCourseIds.includes(course.id);
                    const catStyle = getCategoryStyle(course.category);

                    return (
                      <Card
                        key={course.id}
                        className="bg-slate-900 border-slate-800 text-slate-100 flex flex-col hover:border-slate-700 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 group"
                      >
                        {/* Card Header */}
                        <div className="p-5 flex-1 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <Badge
                              variant="outline"
                              className={`text-[10px] shrink-0 ${catStyle}`}
                            >
                              {course.category || "General"}
                            </Badge>
                            {isEnrolled && (
                              <Badge className="bg-emerald-600 text-white text-[10px] shrink-0">
                                <CheckCircle2 className="h-3 w-3 mr-1" /> Enrolled
                              </Badge>
                            )}
                          </div>

                          <h3 className="font-bold text-sm text-white leading-snug group-hover:text-primary transition-colors line-clamp-2">
                            {course.title}
                          </h3>

                          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                            {course.description || "No description provided."}
                          </p>

                          <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {course.profiles?.full_name || "Faculty"}
                            </span>
                            {course.duration && (
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {course.duration}
                              </span>
                            )}
                            {course.student_count !== undefined && course.student_count > 0 && (
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {course.student_count}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="px-5 pb-5 pt-3 border-t border-slate-800 flex gap-2">
                          <Button
                            className="flex-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                            size="sm"
                            onClick={() => navigate(`/course/${course.id}`)}
                          >
                            View Course <ArrowRight className="h-3.5 w-3.5 ml-1" />
                          </Button>
                          {!isTeacher && (
                            <Button
                              size="sm"
                              className={`text-xs flex-1 ${
                                isEnrolled
                                  ? "bg-emerald-600/20 text-emerald-400 border border-emerald-600/40 cursor-default"
                                  : "bg-primary hover:bg-primary/90 text-slate-950 font-bold"
                              }`}
                              onClick={() => !isEnrolled && handleEnroll(course.id)}
                              disabled={isEnrolled}
                            >
                              {isEnrolled ? "✓ Enrolled" : "Enroll Free"}
                            </Button>
                          )}
                        </div>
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

export default Courses;
