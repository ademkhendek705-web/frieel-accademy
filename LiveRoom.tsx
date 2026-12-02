"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DailyIframe, { type DailyCall } from "@daily-co/daily-js";
import { DailyAudio, DailyProvider, useDaily, useMeetingState } from "@daily-co/daily-react";
import { Loader2, Video } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import VideoGrid from "./VideoGrid";
import Controls from "./Controls";
import Sidebar from "./Sidebar";

type JoinInfo = { url: string; token: string; isTeacher: boolean; title: string };

export default function LiveRoom({ sessionId }: { sessionId: string }) {
  const [callObject, setCallObject] = useState<DailyCall | null>(null);

  // Un seul objet d'appel par page (compatible React Strict Mode)
  useEffect(() => {
    const co = DailyIframe.getCallInstance() ?? DailyIframe.createCallObject();
    setCallObject(co);
    return () => {
      co.destroy();
    };
  }, []);

  if (!callObject) return <Centered><Loader2 className="animate-spin" /></Centered>;

  return (
    <DailyProvider callObject={callObject}>
      <Room sessionId={sessionId} />
    </DailyProvider>
  );
}

function Room({ sessionId }: { sessionId: string }) {
  const daily = useDaily();
  const router = useRouter();
  const meetingState = useMeetingState();
  const { user } = useAuth();
  const [info, setInfo] = useState<JoinInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  // Le clic sur « Rejoindre » est aussi le geste utilisateur exigé par les navigateurs pour l'audio
  const join = useCallback(async () => {
    if (!daily || !user) return;
    setJoining(true);
    setError(null);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch("/api/live/join", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Impossible de rejoindre");
      setInfo(data);
      await daily.join({ url: data.url, token: data.token, startVideoOff: false, startAudioOff: false });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setJoining(false);
    }
  }, [daily, user, sessionId]);

  const leave = useCallback(async () => {
    await daily?.leave();
    router.push("/dashboard");
  }, [daily, router]);

  if (meetingState !== "joined-meeting") {
    return (
      <Centered>
        <div className="w-full max-w-sm space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
            <Video size={26} />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Prêt à rejoindre le cours ?</h1>
            <p className="mt-1 text-sm text-neutral-400">
              Votre navigateur va demander l’accès à la caméra et au micro.
            </p>
          </div>
          {error && <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
          <button
            onClick={join}
            disabled={joining || !user}
            className="w-full rounded-lg bg-emerald-400 px-4 py-2.5 font-medium text-neutral-950 transition hover:bg-emerald-300 disabled:opacity-50"
          >
            {joining ? "Connexion…" : "Rejoindre le live"}
          </button>
        </div>
      </Centered>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-neutral-950 text-neutral-100">
      <header className="flex items-center justify-between border-b border-neutral-800 px-4 py-3">
        <h1 className="truncate font-medium">{info?.title ?? "Cours en direct"}</h1>
        <span className="flex items-center gap-2 text-sm text-red-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> En direct
        </span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <main className="min-h-0 flex-1 p-3">
          <VideoGrid />
        </main>
        <Sidebar sessionId={sessionId} />
      </div>

      <Controls onLeave={leave} />
      {/* Joue l'audio de tous les participants distants */}
      <DailyAudio />
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-950 p-6 text-neutral-100">
      {children}
    </div>
  );
}
