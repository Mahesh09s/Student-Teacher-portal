import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StudentDashboardStats, TeacherDashboardStats } from "@/types";

/**
 * Fetches live dashboard statistics from Supabase.
 * Falls back to graceful defaults for demo mode.
 */
export function useDashboardStats(userId: string | undefined, isTeacher: boolean) {
  const [studentStats, setStudentStats] = useState<StudentDashboardStats>({
    enrolledCourses: 0,
    submissionsCount: 0,
    avgGrade: null,
    pendingAssignments: 0,
    completedCourses: 0,
  });

  const [teacherStats, setTeacherStats] = useState<TeacherDashboardStats>({
    totalCourses: 0,
    totalStudents: 0,
    totalAssignments: 0,
    avgGradeAcrossCourses: null,
    pendingSubmissions: 0,
  });

  const [recentCourses, setRecentCourses] = useState<Array<{
    id: string;
    title: string;
    category: string | null;
    description: string | null;
    student_count: number;
  }>>([]);

  const [upcomingDeadlines, setUpcomingDeadlines] = useState<Array<{
    id: string;
    title: string;
    course: string;
    due_date: string;
  }>>([]);

  const [recentGrades, setRecentGrades] = useState<Array<{
    assignment: string;
    grade: number;
    feedback: string | null;
    graded_at: string;
  }>>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      setLoading(true);
      try {
        if (isTeacher) {
          await fetchTeacherStats(userId);
        } else {
          await fetchStudentStats(userId);
        }
      } catch (err) {
        console.warn("Dashboard stats fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [userId, isTeacher]);

  const fetchTeacherStats = async (teacherId: string) => {
    // Fetch teacher's courses
    const { data: coursesRaw } = await supabase
      .from("courses")
      .select("id, title, description")
      .eq("teacher_id", teacherId)
      .order("created_at", { ascending: false });

    // Cast to any since 'category' column is added via migration but not in generated types yet
    const courses: any[] = (coursesRaw || []) as any[];

    // Fetch all enrollments for teacher's courses
    const courseIds = courses.map((c) => c.id);
    let totalStudents = 0;
    const courseWithCounts: any[] = [];

    for (const course of courses) {
      const { count } = await supabase
        .from("enrollments")
        .select("*", { count: "exact", head: true })
        .eq("course_id", course.id);
      const cnt = count || 0;
      totalStudents += cnt;
      courseWithCounts.push({ ...course, student_count: cnt });
    }

    setRecentCourses(courseWithCounts.slice(0, 4));

    // Fetch total assignments
    const { count: assignmentCount } = await supabase
      .from("assignments")
      .select("*", { count: "exact", head: true })
      .in("course_id", courseIds.length > 0 ? courseIds : ["none"]);

    // Fetch all grades for teacher's courses to compute avg
    const { data: gradesData } = await supabase
      .from("grades")
      .select("grade, submissions(assignments(course_id))")
      .not("grade", "is", null);

    const validGrades = (gradesData || [])
      .filter((g) => g.grade !== null)
      .map((g) => Number(g.grade));

    const avg = validGrades.length > 0
      ? Math.round(validGrades.reduce((a, b) => a + b, 0) / validGrades.length)
      : null;

    setTeacherStats({
      totalCourses: courses.length,
      totalStudents,
      totalAssignments: assignmentCount || 0,
      avgGradeAcrossCourses: avg,
      pendingSubmissions: 0,
    });
  };

  const fetchStudentStats = async (studentId: string) => {
    // Fetch enrollments — cast through any since 'category' not in generated types yet
    const { data: enrollmentsRaw } = await supabase
      .from("enrollments")
      .select("course_id, courses(id, title, description)")
      .eq("student_id", studentId);

    const enrollments: any[] = (enrollmentsRaw || []) as any[];
    const enrolledCourseIds = enrollments.map((e) => e.course_id);

    // Build recent courses list
    const coursesForDisplay = enrollments.slice(0, 4).map((e: any) => ({
      id: e.course_id,
      title: e.courses?.title || "Course",
      category: e.courses?.category || null,
      description: e.courses?.description || null,
      student_count: 0,
    }));
    setRecentCourses(coursesForDisplay);

    // Fetch upcoming assignments (due in next 14 days)
    const now = new Date().toISOString();
    const twoWeeksOut = new Date(Date.now() + 86400000 * 14).toISOString();
    const { data: assignmentsData } = await supabase
      .from("assignments")
      .select("id, title, due_date, courses(title)")
      .in("course_id", enrolledCourseIds.length > 0 ? enrolledCourseIds : ["none"])
      .gte("due_date", now)
      .lte("due_date", twoWeeksOut)
      .order("due_date", { ascending: true })
      .limit(5);

    setUpcomingDeadlines(
      (assignmentsData || []).map((a) => ({
        id: a.id,
        title: a.title,
        course: (a.courses as { title: string })?.title || "Course",
        due_date: a.due_date || "",
      }))
    );

    // Fetch submissions count
    const { count: submissionCount } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true })
      .eq("student_id", studentId);

    // Fetch grades + recent grades
    const { data: submissionsWithGrades } = await supabase
      .from("submissions")
      .select("id, grades(grade, feedback, graded_at), assignments(title)")
      .eq("student_id", studentId)
      .limit(20);

    const gradesWithInfo: Array<{ assignment: string; grade: number; feedback: string | null; graded_at: string }> = [];
    let gradeSum = 0;
    let gradeCount = 0;

    (submissionsWithGrades || []).forEach((sub) => {
      const subAny = sub as any;
      const gradeField = subAny.grades;
      const gradeArr = Array.isArray(gradeField) ? gradeField : (gradeField ? [gradeField] : []);
      if (gradeArr.length > 0 && gradeArr[0].grade !== null) {
        gradeSum += Number(gradeArr[0].grade);
        gradeCount++;
        gradesWithInfo.push({
          assignment: subAny.assignments?.title || "Assignment",
          grade: Number(gradeArr[0].grade),
          feedback: gradeArr[0].feedback,
          graded_at: gradeArr[0].graded_at,
        });
      }
    });

    setRecentGrades(gradesWithInfo.slice(0, 5));

    const avgGrade = gradeCount > 0 ? Math.round(gradeSum / gradeCount) : null;

    setStudentStats({
      enrolledCourses: enrollments.length,
      submissionsCount: submissionCount || 0,
      avgGrade,
      pendingAssignments: (assignmentsData || []).length,
      completedCourses: Math.floor(enrollments.length * 0.4), // approx
    });
  };

  return {
    studentStats,
    teacherStats,
    recentCourses,
    upcomingDeadlines,
    recentGrades,
    loading,
  };
}
