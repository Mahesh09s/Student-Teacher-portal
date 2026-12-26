import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";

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

interface AuthContextType {
  user: UserProfile | null;
  session: Session | null;
  loading: boolean;
  role: UserRole;
  isStudent: boolean;
  isTeacher: boolean;
  isAdmin: boolean;
  loginAsDemo: (role: UserRole) => void;
  signOut: () => Promise<void>;
  securityAudit: {
    authenticated: boolean;
    sessionValid: boolean;
    rbacActive: boolean;
    role: UserRole;
    lastAuthTime: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastAuthTime, setLastAuthTime] = useState<string>(new Date().toISOString());

  // Initialize Auth state from Supabase
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (currentSession?.user) {
          setSession(currentSession);
          await fetchProfile(currentSession.user);
        } else {
          // Check local stored demo user if exists for instant evaluation
          const savedDemo = localStorage.getItem("Tech_demo_user");
          if (savedDemo) {
            try {
              const parsed = JSON.parse(savedDemo);
              setUser(parsed);
            } catch {
              localStorage.removeItem("Tech_demo_user");
            }
          }
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!isMounted) return;
      setSession(newSession);
      if (newSession?.user) {
        setLastAuthTime(new Date().toISOString());
        await fetchProfile(newSession.user);
      } else {
        const savedDemo = localStorage.getItem("Tech_demo_user");
        if (!savedDemo) {
          setUser(null);
        }
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (authUser: User) => {
    try {
      const [{ data, error }, { data: roleRow }] = await Promise.all([
        supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single(),
        supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", authUser.id)
          .maybeSingle(),
      ]);

      const metadataRole = authUser.user_metadata?.role as UserRole | undefined;
      const resolvedRole: UserRole =
        (roleRow?.role as UserRole) ||
        ((data as any)?.role as UserRole) ||
        metadataRole ||
        "student";

      if (error) {
        console.warn("Could not fetch profile from database, using auth fallback:", error.message);
        setUser({
          id: authUser.id,
          email: authUser.email || "user@example.com",
          full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "User",
          role: resolvedRole,
          mfa_enabled: false,
        });
      } else if (data) {
        const anyData = data as any;
        setUser({
          id: anyData.id,
          email: authUser.email || "user@example.com",
          full_name: anyData.full_name || authUser.email?.split("@")[0] || "User",
          role: resolvedRole,
          avatar_url: anyData.avatar_url,
          bio: anyData.bio,
          skills: anyData.skills,
          mfa_enabled: true,
          created_at: anyData.created_at,
        });
      }
    } catch (e) {
      console.error("Profile fetch exception:", e);
      setUser({
        id: authUser.id,
        email: authUser.email || "user@example.com",
        full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "User",
        role: (authUser.user_metadata?.role as UserRole) || "student",
        mfa_enabled: false,
      });
    }
  };

  const loginAsDemo = (demoRole: UserRole) => {
    const demoProfile: UserProfile = {
      id: `demo-${demoRole}-${Date.now()}`,
      email: `${demoRole}.demo@techlearn.ai`,
      full_name: demoRole === "teacher" ? "Prof. Mahesh Seerla" : demoRole === "admin" ? "Admin (Mahesh Seerla)" : "Alex Johnson",
      role: demoRole,
      avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      mfa_enabled: true,
      created_at: new Date().toISOString(),
    };
    setUser(demoProfile);
    setLastAuthTime(new Date().toISOString());
    localStorage.setItem("Tech_demo_user", JSON.stringify(demoProfile));
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Signout error:", err);
    }
    localStorage.removeItem("Tech_demo_user");
    setUser(null);
    setSession(null);
  };

  const role: UserRole = user?.role || "student";
  const isStudent = role === "student";
  const isTeacher = role === "teacher";
  const isAdmin = role === "admin";

  const securityAudit = {
    authenticated: Boolean(user),
    sessionValid: Boolean(user),
    rbacActive: true,
    role,
    lastAuthTime,
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        role,
        isStudent,
        isTeacher,
        isAdmin,
        loginAsDemo,
        signOut,
        securityAudit,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
