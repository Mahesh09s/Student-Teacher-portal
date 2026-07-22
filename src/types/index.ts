/**
 * Shared TypeScript interfaces for TechLearn AI Portal
 * Import from here to eliminate `any` types across the codebase.
 */

// ── User & Auth ──────────────────────────────────────────────
export type UserRole = "student" | "teacher" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  bio?: string;
  skills?: string[];
  mfa_enabled?: boolean;
  created_at?: string;
}

// ── Course ───────────────────────────────────────────────────
export interface Course {
  id: string;
  title: string;
  description: string | null;
  duration: string | null;
  category?: string | null;
  teacher_id: string;
  created_at: string;
  updated_at: string;
  /** Joined via courses_teacher_id_fkey */
  profiles?: {
    full_name: string;
  };
  /** Computed: number of enrollments */
  student_count?: number;
}

// ── Enrollment ───────────────────────────────────────────────
export interface Enrollment {
  id: string;
  course_id: string;
  student_id: string;
  enrolled_at: string;
  courses?: Course;
}

// ── Assignment ───────────────────────────────────────────────
export interface Assignment {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  courses?: Pick<Course, "id" | "title" | "teacher_id">;
}

// ── Submission ───────────────────────────────────────────────
export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  content: string | null;
  file_url: string | null;
  submitted_at: string;
  profiles?: {
    full_name: string;
  };
  grades?: Grade[];
}

// ── Grade ────────────────────────────────────────────────────
export interface Grade {
  id: string;
  submission_id: string;
  grade: number | null;
  feedback: string | null;
  graded_at: string;
  graded_by: string;
}

// ── Course Material ──────────────────────────────────────────
export interface CourseMaterial {
  id: string;
  course_id: string;
  title: string;
  file_url: string;
  file_type: string | null;
  uploaded_at: string;
}

// ── Discussion ───────────────────────────────────────────────
export interface DiscussionPost {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  course_id: string;
  parent_id: string | null;
  profiles: {
    full_name: string;
    role?: string;
  };
  courses: {
    title: string;
  };
  /** Computed: number of likes */
  like_count?: number;
  /** Whether current user has liked this post */
  user_liked?: boolean;
}

// ── Notification ─────────────────────────────────────────────
export type NotificationType =
  | "assignment"
  | "grade"
  | "announcement"
  | "enrollment"
  | "submission"
  | "info";

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  action_url?: string | null;
  created_at: string;
}

// ── Dashboard Stats ──────────────────────────────────────────
export interface StudentDashboardStats {
  enrolledCourses: number;
  submissionsCount: number;
  avgGrade: number | null;
  pendingAssignments: number;
  completedCourses: number;
}

export interface TeacherDashboardStats {
  totalCourses: number;
  totalStudents: number;
  totalAssignments: number;
  avgGradeAcrossCourses: number | null;
  pendingSubmissions: number;
}

// ── Analytics ────────────────────────────────────────────────
export interface GradeTrendPoint {
  date: string;
  grade: number;
  assignment: string;
}

export interface CourseEngagement {
  course: string;
  submissions: number;
  avgGrade: number;
}

// ── AI Evaluation ────────────────────────────────────────────
export interface AiEvaluationResult {
  suggestedGrade: number;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  summary: string;
}

export interface AiEvaluationRequest {
  submissionContent: string;
  assignmentTitle: string;
  rubric?: string;
}
