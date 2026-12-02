"use client";
import {
  DailyVideo,
  useAudioTrack,
  useParticipantIds,
  useParticipantProperty,
  useScreens,
  useVideoTrack,
} from "@daily-co/daily-react";
import { MicOff, MonitorUp } from "lucide-react";

export default function VideoGrid() {
  const ids = useParticipantIds();
  const screens = useScreens();

  // Un partage d'écran actif prend la place principale, les caméras passent en bandeau
  if (screens.length > 0) {
    const main = screens[0];
    return (
      <div className="flex h-full flex-col gap-3">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-black">
          <DailyVideo
            sessionId={main.session_id}
            type="screenVideo"
            fit="contain"
            className="h-full w-full"
          />
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-xs">
            <MonitorUp size={14} /> Écran partagé
          </span>
        </div>
        <div className="flex h-28 gap-3 overflow-x-auto">
          {ids.map((id) => (
            <Tile key={id} id={id} className="aspect-video h-full shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  const cols = ids.length <= 1 ? "grid-cols-1" : ids.length <= 4 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 lg:grid-cols-3";
  return (
    <div className={`grid h-full auto-rows-fr gap-3 ${cols}`}>
      {ids.map((id) => (
        <Tile key={id} id={id} />
      ))}
    </div>
  );
}

function Tile({ id, className = "" }: { id: string; className?: string }) {
  const video = useVideoTrack(id);
  const audio = useAudioTrack(id);
  const name = useParticipantProperty(id, "user_name") as string | undefined;
  const isLocal = useParticipantProperty(id, "local") as boolean | undefined;
  const isOwner = useParticipantProperty(id, "owner") as boolean | undefined;

  return (
    <div className={`relative min-h-0 overflow-hidden rounded-xl bg-neutral-900 ${className}`}>
      {video.isOff ? (
        <div className="flex h-full w-full items-center justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-800 text-xl font-semibold text-neutral-300">
            {(name ?? "?").slice(0, 1).toUpperCase()}
          </span>
        </div>
      ) : (
        <DailyVideo
          sessionId={id}
          type="video"
          automirror
          fit="cover"
          className="h-full w-full"
        />
      )}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-xs">
        {audio.isOff && <MicOff size={12} className="text-red-400" />}
        <span className="max-w-[10rem] truncate">{name ?? "Invité"}{isLocal ? " (vous)" : ""}</span>
        {isOwner && <span className="rounded bg-emerald-400/20 px-1 text-emerald-300">Prof</span>}
      </div>
    </div>
  );
}
