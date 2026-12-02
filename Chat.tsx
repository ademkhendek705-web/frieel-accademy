"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { Send } from "lucide-react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";

type Msg = { id: string; uid: string; name: string; role: "teacher" | "student"; text: string };

export default function Chat({ sessionId }: { sessionId: string }) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Chat en temps réel : sessions/{id}/messages
  useEffect(() => {
    const q = query(
      collection(db, "sessions", sessionId, "messages"),
      orderBy("createdAt", "asc"),
      limitToLast(200),
    );
    return onSnapshot(q, (snap) =>
      setMessages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Msg, "id">) }))),
    );
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value || !user || !profile) return;
    setText("");
    await addDoc(collection(db, "sessions", sessionId, "messages"), {
      uid: user.uid,
      name: profile.displayName,
      role: profile.role,
      text: value.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 && (
          <p className="pt-6 text-center text-sm text-neutral-500">Aucun message. Posez votre première question.</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className="text-sm">
            <p className="text-xs text-neutral-400">
              {m.name}
              {m.role === "teacher" && <span className="ml-1.5 text-emerald-300">Prof</span>}
            </p>
            <p className="break-words text-neutral-100">{m.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-neutral-800 p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Écrire un message"
          maxLength={500}
          className="min-w-0 flex-1 rounded-lg bg-neutral-900 px-3 py-2 text-sm outline-none ring-1 ring-neutral-800 focus:ring-emerald-400"
        />
        <button
          type="submit"
          aria-label="Envoyer"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400 text-neutral-950 hover:bg-emerald-300"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
