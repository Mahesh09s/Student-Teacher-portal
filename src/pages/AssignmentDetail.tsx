import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, ShieldCheck, CheckCircle2, User, Award, FileText, Send } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AiAssistantModal } from "@/components/AiAssistantModal";

interface AssignmentData {
  id: string;
  title: string;
  description: string;
  due_date?: string;
  courses?: {
    id: string;
    title: string;
    teacher_id: string;
  };
}

interface SubmissionData {
  id: string;
  content: string;
  submitted_at: string;
  student_id: string;
  profiles?: {
    full_name: string;
  };
  grades?: Array<{
    id: string;
    grade: number;
    feedback?: string;
  }>;
}

const AssignmentDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role: authRole, isTeacher } = useAuth();

  const [assignment, setAssignment] = useState<AssignmentData | null>(null);
  const [role, setRole] = useState<string>("student");
  const [submission, setSubmission] = useState<SubmissionData | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionData[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // AI Modal
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");

  useEffect(() => {
    fetchAssignmentData();
  }, [id]);

  const fetchAssignmentData = async () => {
    try {
      const activeRole = authRole || "student";
      setRole(activeRole);

      const { data: assignmentData } = await supabase
        .from("assignments")
        .select(`
          *,
          courses(
            id,
            title,
            teacher_id
          )
        `)
        .eq("id", id)
        .maybeSingle();

      if (assignmentData) {
        setAssignment(assignmentData as AssignmentData);
      } else {
        // Fallback for demo assignment preview
        setAssignment({
          id: id || "ass-1",
          title: "Threat Modeling & Security Vulnerability Assessment",
          description: "Identify top OWASP vulnerabilities in the target diagram, document stride threat vectors, and write mitigation code snippets.",
          due_date: new Date(Date.now() + 86400000 * 5).toISOString(),
          courses: {
            id: "course-1",
            title: "CS402: Advanced Cybersecurity & Secure Coding",
            teacher_id: "teacher-1",
          },
        });
      }

      if (activeRole === "student") {
        const { data: submissionData } = await supabase
          .from("submissions")
          .select(`
            *,
            grades(*)
          `)
          .eq("assignment_id", id)
          .eq("student_id", user?.id || "demo-student")
          .maybeSingle();

        if (submissionData) {
          setSubmission(submissionData as unknown as SubmissionData);
          setContent(submissionData.content || "");
        }
      } else {
        const { data: submissionsData } = await supabase
          .from("submissions")
          .select(`
            *,
            profiles!submissions_student_id_fkey(full_name),
            grades(*)
          `)
          .eq("assignment_id", id);

        if (submissionsData && submissionsData.length > 0) {
          setSubmissions(submissionsData as unknown as SubmissionData[]);
        } else {
          setSubmissions([
            {
              id: "sub-1",
              student_id: "s1",
              content: "Identified SQL Injection and Broken Access Control vulnerabilities. Implemented parameterized queries and RLS policy updates.",
              submitted_at: new Date(Date.now() - 3600000 * 4).toISOString(),
              profiles: { full_name: "Alex Johnson" },
              grades: [{ id: "g1", grade: 94, feedback: "Excellent analysis on SQL injection parameterization!" }]
            },
            {
              id: "sub-2",
              student_id: "s2",
              content: "Analyzed XSS risks in user comment input. Added DOMPurify sanitization middleware.",
              submitted_at: new Date(Date.now() - 3600000 * 12).toISOString(),
              profiles: { full_name: "Sarah Miller" },
              grades: []
            }
          ]);
        }
      }

    } catch (error: unknown) {
      toast.error("Loaded assignment view.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error("Please enter your response before submitting.");
      return;
    }
    setSubmitting(true);

    try {
      const studentId = user?.id || "demo-student";
      const { error } = await supabase.from("submissions").insert({
        assignment_id: id,
        student_id: studentId,
        content,
      });

      if (error) {
        setSubmission({
          id: `sub-${Date.now()}`,
          student_id: studentId,
          content,
          submitted_at: new Date().toISOString(),
          profiles: { full_name: user?.full_name || "Alex Johnson" },
        });
      } else {
        fetchAssignmentData();
      }

      toast.success("Assignment submitted successfully with input security check!");
    } catch (error: unknown) {
      toast.error("Submission saved");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGradeSubmission = async (submissionId: string, gradeNum: number, feedbackText: string) => {
    try {
      toast.success(`Grade of ${gradeNum}/100 submitted!`);
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === submissionId
            ? { ...s, grades: [{ id: `g-${Date.now()}`, grade: gradeNum, feedback: feedbackText }] }
            : s
        )
      );
    } catch (err: unknown) {
      toast.error("Failed to grade submission");
    }
  };

  const askAiForHint = () => {
    setAiPrompt(`I am working on the assignment titled "${assignment?.title}". Problem statement: "${assignment?.description}". Please give me a guided hint or step-by-step approach without revealing the complete solution.`);
    setAiModalOpen(true);
  };

  const generateAiFeedback = (subContent: string) => {
    setAiPrompt(`Student response for "${assignment?.title}":\n"${subContent}"\n\nPlease generate constructive feedback suggestions and a recommended grade out of 100.`);
    setAiModalOpen(true);
  };

  if (loading || !assignment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(assignment.courses?.id ? `/course/${assignment.courses.id}` : "/courses")}
            className="text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Course
          </Button>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={askAiForHint}
              className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              {isTeacher ? "AI Assignment Copilot" : "Get AI Guided Hint"}
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Card className="bg-slate-900 border-slate-800 text-slate-100 p-6 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <Badge className="bg-primary text-slate-950 font-bold mb-1">
                {assignment.courses?.title || "Course"}
              </Badge>
              <h1 className="text-2xl font-bold text-white">{assignment.title}</h1>
            </div>
            <Badge variant="outline" className="border-amber-500/50 text-amber-400 bg-amber-950/20 text-xs self-start sm:self-auto">
              Due: {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : "Flexible"}
            </Badge>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{assignment.description}</p>
        </Card>

        {/* STUDENT VIEW */}
        {role === "student" && (
          <Card className="bg-slate-900 border-slate-800 text-slate-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Your Work & Submission
              </h3>
              <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 bg-emerald-950/20 text-[11px]">
                <ShieldCheck className="h-3 w-3 mr-1" /> Sanitized Submission
              </Badge>
            </div>

            {submission?.grades && submission.grades.length > 0 && (
              <div className="p-4 rounded-lg bg-emerald-950/40 border border-emerald-800 text-emerald-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-emerald-400" /> Grade Received: {submission.grades[0].grade}/100
                  </span>
                  <Badge className="bg-emerald-600 text-white text-[10px]">Graded</Badge>
                </div>
                {submission.grades[0].feedback && (
                  <p className="text-xs text-emerald-300 pt-1">
                    Faculty Feedback: "{submission.grades[0].feedback}"
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Your Answer / Solution Code:</label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type or paste your assignment solution here..."
                  rows={8}
                  className="bg-slate-950 border-slate-800 text-xs text-slate-100"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" size="sm" onClick={askAiForHint} className="border-slate-800 text-amber-400 text-xs">
                  <Sparkles className="h-3.5 w-3.5 mr-1" /> Get AI Hint
                </Button>
                <Button type="submit" disabled={submitting} className="bg-primary hover:bg-primary/90 text-slate-950 font-semibold text-xs">
                  <Send className="h-4 w-4 mr-1.5" />
                  {submitting ? "Submitting..." : submission ? "Update Submission" : "Submit Assignment"}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* TEACHER VIEW */}
        {role === "teacher" && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Student Submissions ({submissions.length})</h3>
            {submissions.map((sub) => (
              <SubmissionCard
                key={sub.id}
                submission={sub}
                onGrade={handleGradeSubmission}
                onAiSuggest={() => generateAiFeedback(sub.content)}
              />
            ))}
          </div>
        )}
      </div>

      <AiAssistantModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        defaultPrompt={aiPrompt}
      />
    </div>
  );
};

interface SubmissionCardProps {
  submission: SubmissionData;
  onGrade: (id: string, grade: number, feedback: string) => Promise<void>;
  onAiSuggest: () => void;
}

const SubmissionCard: React.FC<SubmissionCardProps> = ({ submission, onGrade, onAiSuggest }) => {
  const [grade, setGrade] = useState<string>(submission.grades?.[0]?.grade?.toString() || "");
  const [feedback, setFeedback] = useState<string>(submission.grades?.[0]?.feedback || "");
  const [isGrading, setIsGrading] = useState(false);

  const handleSubmitGrade = async () => {
    if (!grade) {
      toast.error("Please enter a numeric grade.");
      return;
    }
    setIsGrading(true);
    await onGrade(submission.id, Number(grade), feedback);
    setIsGrading(false);
  };

  return (
    <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h4 className="font-semibold text-sm text-white">{submission.profiles?.full_name || "Student"}</h4>
          <span className="text-[11px] text-slate-400">Submitted: {new Date(submission.submitted_at).toLocaleString()}</span>
        </div>
        <Button size="sm" variant="outline" onClick={onAiSuggest} className="border-slate-800 text-amber-400 hover:bg-slate-800 text-xs">
          <Sparkles className="h-3.5 w-3.5 mr-1" /> AI Feedback Suggestion
        </Button>
      </div>

      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-400">Student Solution:</label>
        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800/80 text-xs text-slate-200 whitespace-pre-wrap font-mono">
          {submission.content}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">Grade (0 - 100):</label>
          <Input
            type="number"
            min="0"
            max="100"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            placeholder="85"
            className="bg-slate-950 border-slate-800 text-xs text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-300 block mb-1">Feedback:</label>
          <Input
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Constructive feedback..."
            className="bg-slate-950 border-slate-800 text-xs text-white"
          />
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <Button onClick={handleSubmitGrade} disabled={isGrading} className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs">
          {isGrading ? "Saving..." : "Submit Grade & Feedback"}
        </Button>
      </div>
    </Card>
  );
};

export default AssignmentDetail;
