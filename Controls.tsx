"use client";
import {
  useAudioTrack,
  useDaily,
  useLocalSessionId,
  useScreenShare,
  useVideoTrack,
} from "@daily-co/daily-react";
import { Mic, MicOff, MonitorOff, MonitorUp, PhoneOff, Video, VideoOff } from "lucide-react";
import type { ComponentType } from "react";

export default function Controls({ onLeave }: { onLeave: () => void }) {
  const daily = useDaily();
  const localId = useLocalSessionId();
  const video = useVideoTrack(localId);
  const audio = useAudioTrack(localId);
  const { isSharingScreen, startScreenShare, stopScreenShare } = useScreenShare();

  const camOff = video.isOff;
  const micOff = audio.isOff;

  return (
    <footer className="flex items-center justify-center gap-3 border-t border-neutral-800 bg-neutral-950 px-4 py-3">
      <Btn
        label={micOff ? "Activer le micro" : "Couper le micro"}
        off={micOff}
        Icon={micOff ? MicOff : Mic}
        onClick={() => daily?.setLocalAudio(micOff)}
      />
      <Btn
        label={camOff ? "Activer la caméra" : "Couper la caméra"}
        off={camOff}
        Icon={camOff ? VideoOff : Video}
        onClick={() => daily?.setLocalVideo(camOff)}
      />
      <Btn
        label={isSharingScreen ? "Arrêter le partage" : "Partager l’écran"}
        active={isSharingScreen}
        Icon={isSharingScreen ? MonitorOff : MonitorUp}
        onClick={() => (isSharingScreen ? stopScreenShare() : startScreenShare())}
        className="hidden sm:flex" // le partage d'écran n'existe pas sur la plupart des mobiles
      />
      <button
        onClick={onLeave}
        aria-label="Quitter le cours"
        title="Quitter le cours"
        className="flex h-11 items-center gap-2 rounded-full bg-red-500 px-5 text-sm font-medium text-white transition hover:bg-red-400"
      >
        <PhoneOff size={18} /> Quitter
      </button>
    </footer>
  );
}

function Btn({
  Icon,
  label,
  onClick,
  off,
  active,
  className = "",
}: {
  Icon: ComponentType<{ size?: number }>;
  label: string;
  onClick: () => void;
  off?: boolean;
  active?: boolean;
  className?: string;
}) {
  const tone = off
    ? "bg-red-500/15 text-red-300 hover:bg-red-500/25"
    : active
      ? "bg-emerald-400 text-neutral-950 hover:bg-emerald-300"
      : "bg-neutral-800 text-neutral-100 hover:bg-neutral-700";
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300 ${tone} ${className}`}
    >
      <Icon size={20} />
    </button>
  );
}
