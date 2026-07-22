import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Bot, Sparkles, Send, Copy, Check, ShieldCheck, HelpCircle, FileText, BookOpen, UserCheck, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPrompt?: string;
  contextInfo?: Record<string, unknown>;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  defaultPrompt = "",
  contextInfo,
}) => {
  const { role, isTeacher, isStudent } = useAuth();
  const [activeTab, setActiveTab] = useState<string>(isTeacher ? "teacher" : "student");
  
  // Student inputs
  const [studentPrompt, setStudentPrompt] = useState(defaultPrompt);
  const [studentTaskType, setStudentTaskType] = useState<"general" | "assignment_hint" | "concept_explanation">("general");
  
  // Teacher inputs
  const [teacherPrompt, setTeacherPrompt] = useState(defaultPrompt);
  const [teacherTaskType, setTeacherTaskType] = useState<"course_outline" | "assignment_gen" | "feedback_gen" | "summarize_submissions">("course_outline");
  const [submissionSample, setSubmissionSample] = useState("");

  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [securityStatus, setSecurityStatus] = useState<string>("Inputs sanitized & server-proxied");

  // Input Sanitizer to prevent basic script injections
  const sanitizeInput = (text: string): string => {
    return text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "[Sanitized Script]");
  };

  const handleStudentSubmit = async () => {
    if (!studentPrompt.trim()) {
      toast.error("Please enter a question or topic.");
      return;
    }

    const sanitized = sanitizeInput(studentPrompt);
    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch("/api/ai/student-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: sanitized,
          type: studentTaskType,
          context: contextInfo,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI server error");

      setResponse(data.response);
      toast.success("AI guidance generated successfully!");
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "Failed to reach AI assistant";
      console.error(err);
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherSubmit = async () => {
    if (!teacherPrompt.trim() && teacherTaskType !== "summarize_submissions") {
      toast.error("Please enter details or prompt for the teacher copilot.");
      return;
    }

    const sanitizedPrompt = sanitizeInput(teacherPrompt);
    const sanitizedSubmission = sanitizeInput(submissionSample);

    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch("/api/ai/teacher-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: sanitizedPrompt,
          taskType: teacherTaskType,
          submissionText: sanitizedSubmission,
          courseData: contextInfo,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI server error");

      setResponse(data.response);
      toast.success("Teacher AI copilot output ready!");
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "Failed to reach AI copilot";
      console.error(err);
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!response) return;
    navigator.clipboard.writeText(response);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto bg-slate-900 text-slate-100 border-slate-800">
        <DialogHeader className="border-b border-slate-800 pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-primary">
              <Bot className="h-6 w-6 text-primary animate-pulse" />
              Secure AI Academic Assistant
            </DialogTitle>
            <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 bg-emerald-950/30 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Backend Proxied (Gemini 3.6)
            </Badge>
          </div>
          <DialogDescription className="text-slate-400 text-xs mt-1">
            Zero-Trust API Key Architecture • Input Validation & Sanitization Active
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
          <TabsList className="bg-slate-950 border border-slate-800 grid grid-cols-2">
            <TabsTrigger value="student" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Student Tutor
            </TabsTrigger>
            <TabsTrigger value="teacher" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Teacher Copilot
            </TabsTrigger>
          </TabsList>

          {/* STUDENT TAB */}
          <TabsContent value="student" className="space-y-4 pt-4">
            <div className="flex flex-wrap gap-2">
              <Badge
                onClick={() => setStudentTaskType("general")}
                className={`cursor-pointer transition ${studentTaskType === "general" ? "bg-primary text-slate-900" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}
              >
                <HelpCircle className="h-3 w-3 mr-1" /> General Query
              </Badge>
              <Badge
                onClick={() => setStudentTaskType("assignment_hint")}
                className={`cursor-pointer transition ${studentTaskType === "assignment_hint" ? "bg-amber-500 text-slate-900" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}
              >
                <Sparkles className="h-3 w-3 mr-1" /> Guided Assignment Hint
              </Badge>
              <Badge
                onClick={() => setStudentTaskType("concept_explanation")}
                className={`cursor-pointer transition ${studentTaskType === "concept_explanation" ? "bg-cyan-500 text-slate-900" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}
              >
                <FileText className="h-3 w-3 mr-1" /> Concept Explainer
              </Badge>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">
                {studentTaskType === "assignment_hint"
                  ? "Describe where you are stuck on your assignment:"
                  : studentTaskType === "concept_explanation"
                  ? "What concept or topic would you like explained?"
                  : "Ask a learning question:"}
              </label>
              <Textarea
                placeholder="e.g. Can you explain how Row Level Security works in PostgreSQL or give a hint on recursion?"
                value={studentPrompt}
                onChange={(e) => setStudentPrompt(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 min-h-[100px] focus:ring-primary"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-500" /> {securityStatus}
              </span>
              <Button
                onClick={handleStudentSubmit}
                disabled={loading}
                className="bg-primary hover:bg-primary/90 text-slate-950 font-semibold"
              >
                {loading ? (
                  <>Processing with AI...</>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" /> Ask AI Tutor
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          {/* TEACHER TAB */}
          <TabsContent value="teacher" className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={teacherTaskType === "course_outline" ? "default" : "outline"}
                onClick={() => setTeacherTaskType("course_outline")}
                className={`text-xs justify-start h-9 ${teacherTaskType === "course_outline" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-slate-800 text-slate-300"}`}
              >
                <BookOpen className="h-3.5 w-3.5 mr-2" /> Course Outline Generator
              </Button>
              <Button
                type="button"
                variant={teacherTaskType === "assignment_gen" ? "default" : "outline"}
                onClick={() => setTeacherTaskType("assignment_gen")}
                className={`text-xs justify-start h-9 ${teacherTaskType === "assignment_gen" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-slate-800 text-slate-300"}`}
              >
                <FileText className="h-3.5 w-3.5 mr-2" /> Assignment Description Draft
              </Button>
              <Button
                type="button"
                variant={teacherTaskType === "feedback_gen" ? "default" : "outline"}
                onClick={() => setTeacherTaskType("feedback_gen")}
                className={`text-xs justify-start h-9 ${teacherTaskType === "feedback_gen" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-slate-800 text-slate-300"}`}
              >
                <Sparkles className="h-3.5 w-3.5 mr-2" /> Constructive Feedback Suggestion
              </Button>
              <Button
                type="button"
                variant={teacherTaskType === "summarize_submissions" ? "default" : "outline"}
                onClick={() => setTeacherTaskType("summarize_submissions")}
                className={`text-xs justify-start h-9 ${teacherTaskType === "summarize_submissions" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-slate-800 text-slate-300"}`}
              >
                <Bot className="h-3.5 w-3.5 mr-2" /> Summarize Submissions
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">
                {teacherTaskType === "course_outline"
                  ? "Course Topic / Subject & Target Audience:"
                  : teacherTaskType === "assignment_gen"
                  ? "Assignment Goals & Requirements:"
                  : teacherTaskType === "feedback_gen"
                  ? "Student Submission Excerpt or Performance Context:"
                  : "Paste Submissions / Answers to Summarize:"}
              </label>
              <Textarea
                placeholder="Enter details for the AI Copilot to process..."
                value={teacherPrompt}
                onChange={(e) => setTeacherPrompt(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 min-h-[90px] focus:ring-emerald-500"
              />
            </div>

            {teacherTaskType === "feedback_gen" && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Optional Submission Text:</label>
                <Textarea
                  placeholder="Paste student submission code or text here..."
                  value={submissionSample}
                  onChange={(e) => setSubmissionSample(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-xs text-slate-300 h-20"
                />
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-500" /> Protected Faculty Endpoints
              </span>
              <Button
                onClick={handleTeacherSubmit}
                disabled={loading}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
              >
                {loading ? (
                  <>Generating Copilot Response...</>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" /> Generate with Copilot
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* RESPONSE DISPLAY AREA */}
        {response && (
          <div className="mt-4 p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-semibold text-slate-200">Generated AI Analysis</span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={copyToClipboard}
                className="h-7 text-xs text-slate-300 hover:text-white hover:bg-slate-800"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[250px] overflow-y-auto pr-2">
              {response}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
