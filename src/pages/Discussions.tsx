import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, MessageSquare, Reply, Search, Sparkles, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { AiAssistantModal } from "@/components/AiAssistantModal";

interface DiscussionPost {
  id: string;
  content: string;
  created_at: string;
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
}

const Discussions = () => {
  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [newPost, setNewPost] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  
  const { user, role, isTeacher } = useAuth();
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiContextPrompt, setAiContextPrompt] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
    fetchPosts();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session && !user) return;

      if (isTeacher) {
        const { data } = await supabase
          .from("courses")
          .select("*")
          .order("created_at", { ascending: false });
        setCourses(data || []);
      } else {
        const { data } = await supabase
          .from("courses")
          .select("*")
          .order("created_at", { ascending: false });
        setCourses(data || []);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("discussion_posts")
        .select(`
          *,
          courses(title)
        `)
        .order("created_at", { ascending: false });

      if (error) {
        toast.error("Failed to fetch discussions");
        setLoading(false);
        return;
      }

      const postsWithProfiles = await Promise.all(
        (data || []).map(async (post) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, role")
            .eq("id", post.user_id)
            .single();
          
          return {
            ...post,
            profiles: profile || { full_name: "Community Member", role: "student" }
          };
        })
      );

      setPosts(postsWithProfiles as DiscussionPost[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sanitizeInput = (text: string) => text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "[Sanitized]");

  const handlePostSubmit = async () => {
    if (!newPost.trim() || !selectedCourse) {
      toast.error("Please select a course and write your discussion message.");
      return;
    }

    const cleanContent = sanitizeInput(newPost);

    try {
      const userId = user?.id || "demo-user-id";
      const { error } = await supabase.from("discussion_posts").insert({
        content: cleanContent,
        user_id: userId,
        course_id: selectedCourse,
        parent_id: null,
      });

      if (error) {
        // Fallback for demo state if offline
        const localPost: DiscussionPost = {
          id: `local-${Date.now()}`,
          content: cleanContent,
          created_at: new Date().toISOString(),
          user_id: userId,
          course_id: selectedCourse,
          parent_id: null,
          profiles: { full_name: user?.full_name || "User", role },
          courses: { title: courses.find(c => c.id === selectedCourse)?.title || "General Course" }
        };
        setPosts([localPost, ...posts]);
      } else {
        fetchPosts();
      }

      toast.success("Discussion posted with input security check!");
      setNewPost("");
      setSelectedCourse("");
    } catch (err) {
      toast.error("Failed to post message");
    }
  };

  const handleReplySubmit = async (parentId: string) => {
    if (!replyText.trim()) return;

    const parentPost = posts.find(p => p.id === parentId);
    const cleanReply = sanitizeInput(replyText);

    try {
      const userId = user?.id || "demo-user-id";
      const { error } = await supabase.from("discussion_posts").insert({
        content: cleanReply,
        user_id: userId,
        course_id: parentPost?.course_id || courses[0]?.id || "",
        parent_id: parentId,
      });

      if (error) {
        const localReply: DiscussionPost = {
          id: `reply-${Date.now()}`,
          content: cleanReply,
          created_at: new Date().toISOString(),
          user_id: userId,
          course_id: parentPost?.course_id || "",
          parent_id: parentId,
          profiles: { full_name: user?.full_name || "User", role },
          courses: { title: parentPost?.courses?.title || "Discussion" }
        };
        setPosts([localReply, ...posts]);
      } else {
        fetchPosts();
      }

      toast.success("Threaded reply added!");
      setReplyText("");
      setReplyingTo(null);
    } catch (err) {
      toast.error("Error posting reply");
    }
  };

  const triggerAiForThread = (content: string) => {
    setAiContextPrompt(`Analyze and assist with this discussion query:\n"${content}"`);
    setAiModalOpen(true);
  };

  // Group root posts and threaded replies
  const rootPosts = posts.filter((p) => !p.parent_id);
  const getReplies = (parentId: string) => posts.filter((p) => p.parent_id === parentId);

  const filteredPosts = rootPosts.filter((p) =>
    p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.profiles.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.courses.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full" />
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
            <div className="max-w-5xl mx-auto space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h1 className="text-2xl font-bold flex items-center gap-2 text-white">
                    <MessageSquare className="h-6 w-6 text-primary" />
                    Interactive Discussion Forum
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Threaded student-teacher dialogue with input sanitization & AI explanation
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                  className="border-slate-800 text-slate-300 hover:bg-slate-900 text-xs self-start"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
                </Button>
              </div>

              {/* POST CREATION CARD */}
              <Card className="bg-slate-900 border-slate-800 text-slate-100 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white">Start a New Discussion</h2>
                  <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 bg-emerald-950/20 text-[11px]">
                    <ShieldCheck className="h-3 w-3 mr-1" /> Input Shield Enabled
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Course Context:</label>
                    <select
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:ring-primary focus:outline-none"
                    >
                      <option value="">Select Course...</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Textarea
                    placeholder="Share your technical question, assignment thought, or course concept..."
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    rows={3}
                    className="bg-slate-950 border-slate-800 text-slate-100 text-xs"
                  />

                  <div className="flex justify-end">
                    <Button onClick={handlePostSubmit} className="bg-primary hover:bg-primary/90 text-slate-950 font-semibold text-xs">
                      <Send className="h-4 w-4 mr-2" /> Post Discussion
                    </Button>
                  </div>
                </div>
              </Card>

              {/* SEARCH & FILTER BAR */}
              <div className="flex items-center gap-3 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <Search className="h-4 w-4 text-slate-400 ml-2" />
                <Input
                  placeholder="Search discussions by topic, course, or author..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none text-slate-200 text-xs h-8 focus-visible:ring-0"
                />
              </div>

              {/* RECENT DISCUSSIONS FEED */}
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-slate-200">Recent Threads ({filteredPosts.length})</h2>

                {filteredPosts.length === 0 ? (
                  <Card className="bg-slate-900 border-slate-800 p-8 text-center text-slate-400 text-xs">
                    No discussions found. Be the first to start a topic!
                  </Card>
                ) : (
                  filteredPosts.map((post) => {
                    const replies = getReplies(post.id);
                    return (
                      <Card key={post.id} className="bg-slate-900 border-slate-800 text-slate-100 p-5 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-primary font-bold text-xs">
                              {post.profiles.full_name.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-white">{post.profiles.full_name}</span>
                                {post.profiles.role === "teacher" && (
                                  <Badge className="bg-emerald-600 text-white text-[10px] py-0 px-1.5">Teacher</Badge>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-400">
                                {post.courses?.title || "Course"} • {new Date(post.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => triggerAiForThread(post.content)}
                            className="h-7 text-[11px] text-amber-400 hover:text-amber-300 hover:bg-slate-800"
                          >
                            <Sparkles className="h-3 w-3 mr-1" /> Get AI Answer
                          </Button>
                        </div>

                        <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap pl-1">
                          {post.content}
                        </p>

                        {/* THREADED REPLIES DISPLAY */}
                        {replies.length > 0 && (
                          <div className="ml-4 pl-4 border-l-2 border-slate-800 space-y-3 pt-2">
                            {replies.map((reply) => (
                              <div key={reply.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-medium text-primary">{reply.profiles.full_name}</span>
                                  <span className="text-[10px] text-slate-500">{new Date(reply.created_at).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xs text-slate-300">{reply.content}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* REPLY FORM TOGGLE */}
                        <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                            className="h-7 text-xs text-slate-400 hover:text-white hover:bg-slate-800"
                          >
                            <Reply className="h-3.5 w-3.5 mr-1" /> Reply to Thread
                          </Button>
                        </div>

                        {replyingTo === post.id && (
                          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2 mt-2">
                            <Textarea
                              placeholder="Write a reply..."
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              className="bg-slate-900 border-slate-800 text-xs text-slate-100 min-h-[60px]"
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setReplyingTo(null)}
                                className="h-7 text-xs border-slate-800"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleReplySubmit(post.id)}
                                className="h-7 text-xs bg-primary text-slate-950 font-medium"
                              >
                                Send Reply
                              </Button>
                            </div>
                          </div>
                        )}
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      <AiAssistantModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        defaultPrompt={aiContextPrompt}
      />
    </SidebarProvider>
  );
};

export default Discussions;
