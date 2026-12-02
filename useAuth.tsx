"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type Role = "teacher" | "student";
export type Profile = { displayName: string; role: Role; email: string };

type Ctx = { user: User | null; profile: Profile | null; loading: boolean };
const AuthContext = createContext<Ctx>({ user: null, profile: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProfile = () => {};
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      unsubProfile();
      if (!u) {
        setProfile(null);
        setLoading(false);
        return;
      }
      unsubProfile = onSnapshot(doc(db, "users", u.uid), (snap) => {
        setProfile((snap.data() as Profile) ?? null);
        setLoading(false);
      });
    });
    return () => {
      unsubAuth();
      unsubProfile();
    };
  }, []);

  return <AuthContext.Provider value={{ user, profile, loading }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
