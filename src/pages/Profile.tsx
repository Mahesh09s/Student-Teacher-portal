import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  User, Mail, BookOpen, Award, Edit3, Save, X, GraduationCap,
  Loader2, Plus, Trash2, ShieldCheck, BarChart2, Clock,
} from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";

const SKILL_SUGGESTIONS = [
  "JavaScript", "TypeScript", "React", "Python", "Cybersecurity",
  "Machine Learning", "SQL", "Node.js", "AI/ML", "Data Analysis",
  "Network Security", "Cryptography", "Next.js", "PostgreSQL",
];

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, isTeacher } = useAuth();

  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Profile fields
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");

  // Stats
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [submissionsCount, setSubmissionsCount] = useState(0);
  const [avgGrade, setAvgGrade] = useState<number | null>(null);
  const [coursesCreated, setCoursesCreated] = useState(0);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setBio(user.bio || "");
      setSkills(user.skills || []);
      fetchProfileStats();
    }
    setLoading(false);
  }, [user]);

  const fetchProfileStats = async () => {
    if (!user?.id) return;

    try {
      if (isTeacher) {
        const { count } = await supabase
          .from("courses")
          .select("*", { count: "exact", head: true })
          .eq("teacher_id", user.id);
        setCoursesCreated(count || 0);
      } else {
        const { count: enrolled } = await supabase
          .from("enrollments")
          .select("*", { count: "exact", head: true })
          .eq("student_id", user.id);
        setEnrolledCount(enrolled || 0);

        const { count: subs } = await supabase
          .from("submissions")
          .select("*", { count: "exact", head: true })
          .eq("student_id", user.id);
        setSubmissionsCount(subs || 0);

        // Avg grade
        const { data: gradeData } = await supabase
          .from("submissions")
          .select("grades(grade)")
          .eq("student_id", user.id);

        const grades: number[] = [];
        (gradeData || []).forEach((sub) => {
          const gradeField = (sub as any).grades;
          const arr = Array.isArray(gradeField) ? gradeField : (gradeField ? [gradeField] : []);
          if (arr.length > 0 && arr[0].grade !== null) {
            grades.push(Number(arr[0].grade));
          }
        });

        if (grades.length > 0) {
          setAvgGrade(Math.round(grades.reduce((a: number, b: number) => a + b, 0) / grades.length));
        }
      }
    } catch (err) {
      console.warn("Profile stats error:", err);
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);

    try {
      const { error } = await (supabase as any)
        .from("profiles")
        .update({
          full_name: fullName.trim() || user.full_name,
          bio: bio.trim(),
          skills: skills,
        })
        .eq("id", user.id);

      if (error) {
        toast.error("Failed to save profile. " + error.message);
      } else {
        toast.success("Profile updated successfully!");
        setEditMode(false);
      }
    } catch (err) {
      toast.error("Profile save failed.");
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (!s || skills.includes(s)) return;
    setSkills([...skills, s]);
    setNewSkill("");
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-950 text-slate-100">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <TopNav />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto space-y-6">

              {/* PROFILE HERO CARD */}
              <Card className="bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800 text-slate-100 overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-primary/30 via-emerald-500/20 to-primary/10" />
                <div className="px-6 pb-6">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
                    {/* Avatar */}
                    <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center text-2xl font-black text-slate-950 border-4 border-slate-950 shadow-xl shrink-0">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.full_name} className="rounded-2xl w-full h-full object-cover" />
                      ) : (
                        getInitials(fullName || user.full_name || "U")
                      )}
                    </div>

                    <div className="flex-1 sm:pb-2 space-y-1">
                      {editMode ? (
                        <Input
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="bg-slate-800 border-slate-700 text-white font-bold text-lg max-w-sm"
                          placeholder="Your name"
                        />
                      ) : (
                        <h1 className="text-2xl font-bold text-white">{fullName || user.full_name}</h1>
                      )}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={isTeacher ? "bg-emerald-600 text-white" : "bg-primary text-slate-950 font-bold"}>
                          {isTeacher ? "Instructor" : "Student"}
                        </Badge>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {user.email}
                        </span>
                        {user.mfa_enabled && (
                          <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-[10px]">
                            <ShieldCheck className="h-3 w-3 mr-1" /> Verified
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 sm:pb-2 shrink-0">
                      {editMode ? (
                        <>
                          <Button size="sm" onClick={handleSave} disabled={saving} className="bg-primary text-slate-950 font-bold text-xs">
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
                            Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditMode(false)} className="border-slate-700 text-xs">
                            <X className="h-4 w-4 mr-1" /> Cancel
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => setEditMode(true)} className="border-slate-700 text-slate-300 hover:bg-slate-800 text-xs">
                          <Edit3 className="h-4 w-4 mr-1" /> Edit Profile
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* LEFT COLUMN */}
                <div className="lg:col-span-2 space-y-5">

                  {/* BIO */}
                  <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5">
                    <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" /> About Me
                    </h3>
                    {editMode ? (
                      <Textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell others about yourself, your interests, and your learning goals..."
                        className="bg-slate-800 border-slate-700 text-slate-100 text-sm min-h-[100px] resize-none"
                      />
                    ) : (
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {bio || (editMode ? "" : "No bio added yet. Click Edit Profile to add one!")}
                      </p>
                    )}
                  </Card>

                  {/* SKILLS */}
                  <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5">
                    <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-primary" />
                      {isTeacher ? "Areas of Expertise" : "Skills & Technologies"}
                    </h3>

                    <div className="flex flex-wrap gap-2 mb-3">
                      {skills.length > 0 ? skills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="border-primary/40 text-primary bg-primary/10 text-xs flex items-center gap-1"
                        >
                          {skill}
                          {editMode && (
                            <button onClick={() => removeSkill(skill)} className="hover:text-rose-400 transition ml-0.5">
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </Badge>
                      )) : (
                        <p className="text-xs text-slate-500">No skills added yet.</p>
                      )}
                    </div>

                    {editMode && (
                      <>
                        <div className="flex gap-2 mb-3">
                          <Input
                            value={newSkill}
                            onChange={(e) => setNewSkill(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && addSkill()}
                            placeholder="Add a skill (e.g. React, Python...)"
                            className="bg-slate-800 border-slate-700 text-xs text-white"
                          />
                          <Button size="sm" onClick={addSkill} className="bg-primary text-slate-950 shrink-0 text-xs">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {SKILL_SUGGESTIONS.filter((s) => !skills.includes(s)).map((s) => (
                            <button
                              key={s}
                              onClick={() => setSkills([...skills, s])}
                              className="text-[10px] px-2 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition"
                            >
                              + {s}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </Card>
                </div>

                {/* RIGHT COLUMN — STATS */}
                <div className="space-y-4">
                  <Card className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <BarChart2 className="h-4 w-4 text-primary" />
                      {isTeacher ? "Teaching Stats" : "Learning Stats"}
                    </h3>

                    <div className="space-y-3">
                      {isTeacher ? (
                        <>
                          <StatRow icon={<BookOpen className="h-4 w-4 text-primary" />} label="Courses Created" value={coursesCreated} />
                        </>
                      ) : (
                        <>
                          <StatRow icon={<BookOpen className="h-4 w-4 text-primary" />} label="Enrolled Courses" value={enrolledCount} />
                          <StatRow icon={<Award className="h-4 w-4 text-amber-400" />} label="Average Grade" value={avgGrade !== null ? `${avgGrade}%` : "N/A"} />
                          <StatRow icon={<Clock className="h-4 w-4 text-emerald-400" />} label="Assignments Submitted" value={submissionsCount} />
                        </>
                      )}

                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
                        Member since {user.created_at ? new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "N/A"}
                      </div>
                    </div>
                  </Card>

                  <Button
                    variant="outline"
                    className="w-full border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                    onClick={() => navigate("/analytics")}
                  >
                    <BarChart2 className="h-4 w-4 mr-2" /> View Full Analytics
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full border-slate-800 text-slate-300 hover:bg-slate-800 text-xs"
                    onClick={() => navigate("/security")}
                  >
                    <ShieldCheck className="h-4 w-4 mr-2 text-emerald-400" /> Security Settings
                  </Button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

interface StatRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

const StatRow: React.FC<StatRowProps> = ({ icon, label, value }) => (
  <div className="flex items-center justify-between py-1.5 border-b border-slate-800 last:border-none">
    <div className="flex items-center gap-2 text-xs text-slate-400">
      {icon}
      <span>{label}</span>
    </div>
    <span className="text-sm font-bold text-white">{value}</span>
  </div>
);

export default Profile;
