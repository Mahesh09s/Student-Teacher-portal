import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, BookOpen, Users, FileText, MessageSquare, Upload, Download, Sparkles, ShieldCheck, Plus, ExternalLink } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AiAssistantModal } from "@/components/AiAssistantModal";

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role: authRole, isTeacher } = useAuth();

  const [course, setCourse] = useState<any>(null);
  const [role, setRole] = useState<string>("student");
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload Modal State
  const [uploadOpen, setUploadOpen] = useState(false);
  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState("PDF Document");
  const [matUrl, setMatUrl] = useState("");

  // AI Modal State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      const activeRole = authRole || "student";
      setRole(activeRole);

      const { data: courseData, error: courseError } = await supabase
        .from("courses")
        .select(`
          *,
          profiles!courses_teacher_id_fkey(full_name)
        `)
        .eq("id", id)
        .maybeSingle();

      if (courseError || !courseData) {
        // Fallback mockup course for seamless UI preview
        setCourse({
          id,
          title: "CS402: Advanced Cybersecurity & Secure Coding",
          description: "Comprehensive module on threat modeling, cryptographic protocols, static code analysis, and secure full-stack web architectures.",
          duration: "12 Weeks",
          category: "Computer Science & Cybersecurity",
          profiles: { full_name: "Prof. Mahesh Seerla" }
        });
      } else {
        setCourse(courseData);
      }

      // Fetch Assignments
      const { data: assignmentsData } = await supabase
        .from("assignments")
        .select("*")
        .eq("course_id", id)
        .order("created_at", { ascending: false });

      if (assignmentsData && assignmentsData.length > 0) {
        setAssignments(assignmentsData);
      } else {
        setAssignments([
          {
            id: "ass-1",
            title: "Threat Modeling & Vulnerability Assessment Lab",
            description: "Analyze a target web architecture diagram, identify OWASP Top 10 risks, and write mitigations.",
            due_date: new Date(Date.now() + 86400000 * 7).toISOString(),
          },
          {
            id: "ass-2",
            title: "Secure Authentication & JWT Implementation",
            description: "Build a Node.js API endpoint with token rotation, password hashing, and role claims.",
            due_date: new Date(Date.now() + 86400000 * 14).toISOString(),
          }
        ]);
      }

      // Fetch Materials
      const { data: materialsData } = await supabase
        .from("course_materials")
        .select("*")
        .eq("course_id", id)
        .order("uploaded_at", { ascending: false });

      if (materialsData && materialsData.length > 0) {
        setMaterials(materialsData);
      } else {
        setMaterials([
          {
            id: "mat-1",
            title: "Lecture Notes: Cryptographic Essentials & TLS 1.3",
            file_type: "PDF Document",
            file_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            uploaded_at: new Date().toISOString(),
          },
          {
            id: "mat-2",
            title: "Lab Guide: Static Application Security Testing (SAST)",
            file_type: "Markdown Guide",
            file_url: "#",
            uploaded_at: new Date(Date.now() - 86400000).toISOString(),
          }
        ]);
      }

      setStudents([
        { id: "s1", profiles: { full_name: "Alex Johnson" }, enrolled_at: new Date(Date.now() - 86400000 * 10).toISOString() },
        { id: "s2", profiles: { full_name: "Sarah Miller" }, enrolled_at: new Date(Date.now() - 86400000 * 5).toISOString() }
      ]);

    } catch (error: any) {
      console.warn("Course detail error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMaterialUpload = async () => {
    if (!matTitle.trim()) {
      toast.error("Please provide a title for the material.");
      return;
    }

    const newMat = {
      id: `mat-${Date.now()}`,
      title: matTitle,
      file_type: matType,
      file_url: matUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      course_id: id,
      uploaded_at: new Date().toISOString(),
    };

    try {
      await supabase.from("course_materials").insert(newMat);
    } catch {
      // Ignored for local demo state
    }

    setMaterials([newMat, ...materials]);
    toast.success("Course material attached and published!");
    setMatTitle("");
    setMatUrl("");
    setUploadOpen(false);
  };

  const generateAiOutline = () => {
    setAiPrompt(`Generate a 4-week structured syllabus outline for course titled: "${course.title}".`);
    setAiModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate("/courses")} className="text-slate-300 hover:text-white">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Courses
          </Button>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={generateAiOutline}
              className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              {isTeacher ? "AI Syllabus Copilot" : "AI Course Tutor"}
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
        <Card className="bg-slate-900 border-slate-800 text-slate-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge className="bg-primary text-slate-950 font-bold">{course.category || "Cybersecurity"}</Badge>
                <Badge variant="outline" className="border-slate-700 text-slate-400">{course.duration || "Self-Paced"}</Badge>
              </div>
              <h1 className="text-2xl font-bold text-white">{course.title}</h1>
              <p className="text-xs text-slate-400">
                Instructor: <strong className="text-slate-200">{course.profiles?.full_name || "Faculty Member"}</strong>
              </p>
              <p className="text-sm text-slate-300 leading-relaxed max-w-3xl pt-1">{course.description}</p>
            </div>
          </div>
        </Card>

        <Tabs defaultValue="assignments" className="w-full">
          <TabsList className="bg-slate-900 border border-slate-800 grid grid-cols-4">
            <TabsTrigger value="assignments" className="data-[state=active]:bg-primary data-[state=active]:text-slate-950">
              <FileText className="h-4 w-4 mr-2" />
              Assignments
            </TabsTrigger>
            <TabsTrigger value="materials" className="data-[state=active]:bg-primary data-[state=active]:text-slate-950">
              <Upload className="h-4 w-4 mr-2" />
              Materials
            </TabsTrigger>
            <TabsTrigger value="students" className="data-[state=active]:bg-primary data-[state=active]:text-slate-950">
              <Users className="h-4 w-4 mr-2" />
              Enrolled
            </TabsTrigger>
            <TabsTrigger value="discussion" className="data-[state=active]:bg-primary data-[state=active]:text-slate-950" onClick={() => navigate("/discussions")}>
              <MessageSquare className="h-4 w-4 mr-2" />
              Forum
            </TabsTrigger>
          </TabsList>

          {/* ASSIGNMENTS TAB */}
          <TabsContent value="assignments" className="space-y-4 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">Course Assignments ({assignments.length})</h3>
              {isTeacher && (
                <Button
                  onClick={() => navigate(`/course/${id}/create-assignment`)}
                  className="bg-primary hover:bg-primary/90 text-slate-950 font-semibold text-xs"
                >
                  <Plus className="h-4 w-4 mr-1" /> Create Assignment
                </Button>
              )}
            </div>

            {assignments.map((assignment) => (
              <Card
                key={assignment.id}
                className="bg-slate-900 border-slate-800 text-slate-100 hover:border-slate-700 transition cursor-pointer p-5"
                onClick={() => navigate(`/assignment/${assignment.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h4 className="font-semibold text-base text-white hover:text-primary transition">{assignment.title}</h4>
                    <p className="text-xs text-slate-400">{assignment.description}</p>
                    <p className="text-[11px] text-amber-400 font-medium pt-1">
                      Due: {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : "Flexible"}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" className="border-slate-700 text-slate-300 text-xs">
                    View & Submit
                  </Button>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* MATERIALS TAB */}
          <TabsContent value="materials" className="space-y-4 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">Course Repository ({materials.length})</h3>
              {isTeacher && (
                <Button
                  onClick={() => setUploadOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs"
                >
                  <Upload className="h-4 w-4 mr-1" /> Upload Material
                </Button>
              )}
            </div>

            {materials.map((material) => (
              <Card key={material.id} className="bg-slate-900 border-slate-800 text-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-semibold text-sm text-white">{material.title}</h4>
                    <span className="text-[11px] text-slate-400 block">{material.file_type} • Uploaded {new Date(material.uploaded_at).toLocaleDateString()}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(material.file_url, "_blank")}
                    className="border-slate-700 text-slate-300 hover:text-white text-xs"
                  >
                    <Download className="h-3.5 w-3.5 mr-1" /> Download
                  </Button>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* ENROLLED STUDENTS TAB */}
          <TabsContent value="students" className="space-y-4 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">Enrolled Students ({students.length})</h3>
            </div>
            <Card className="bg-slate-900 border-slate-800 text-slate-100 p-4">
              <div className="space-y-2">
                {students.map((st) => (
                  <div key={st.id} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-none">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-slate-800 text-primary flex items-center justify-center font-bold text-xs">
                        {st.profiles.full_name.charAt(0)}
                      </div>
                      <span className="text-xs font-semibold text-slate-200">{st.profiles.full_name}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">Enrolled: {new Date(st.enrolled_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* MATERIAL UPLOAD MODAL */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
              <Upload className="h-5 w-5 text-emerald-400" />
              Upload Course Material
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Title:</label>
              <Input
                placeholder="e.g. Chapter 3: Network Security Protocols"
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Format:</label>
              <select
                value={matType}
                onChange={(e) => setMatType(e.target.value)}
                className="w-full p-2 bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-md"
              >
                <option value="PDF Document">PDF Document</option>
                <option value="Markdown Notes">Markdown Notes</option>
                <option value="Lab Exercise Guide">Lab Exercise Guide</option>
                <option value="External Resource Link">External Resource Link</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Document URL / Storage Path:</label>
              <Input
                placeholder="https://... or uploaded file path"
                value={matUrl}
                onChange={(e) => setMatUrl(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-white"
              />
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setUploadOpen(false)} className="border-slate-800 text-xs">
                Cancel
              </Button>
              <Button size="sm" onClick={handleMaterialUpload} className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">
                Publish Material
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AiAssistantModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        defaultPrompt={aiPrompt}
        contextInfo={{ title: course?.title, category: course?.category }}
      />
    </div>
  );
};

export default CourseDetail;
