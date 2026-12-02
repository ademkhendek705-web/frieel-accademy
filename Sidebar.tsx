"use client";
import { useState } from "react";
import { useParticipantIds, useParticipantProperty } from "@daily-co/daily-react";
import { MessageSquare, Users } from "lucide-react";
import Chat from "./Chat";

export default function Sidebar({ sessionId }: { sessionId: string }) {
  const [tab, setTab] = useState<"chat" | "people">("chat");
  const ids = useParticipantIds();

  const tabCls = (t: string) =>
    `flex flex-1 items-center justify-center gap-2 py-3 text-sm transition ${
      tab === t ? "border-b-2 border-emerald-400 text-white" : "text-neutral-400 hover:text-neutral-200"
    }`;

  return (
    <aside className="flex h-80 w-full flex-col border-t border-neutral-800 lg:h-auto lg:w-80 lg:border-l lg:border-t-0">
      <div className="flex border-b border-neutral-800">
        <button className={tabCls("chat")} onClick={() => setTab("chat")}>
          <MessageSquare size={16} /> Chat
        </button>
        <button className={tabCls("people")} onClick={() => setTab("people")}>
          <Users size={16} /> Participants ({ids.length})
        </button>
      </div>
      {tab === "chat" ? (
        <Chat sessionId={sessionId} />
      ) : (
        <ul className="flex-1 space-y-1 overflow-y-auto p-3">
          {ids.map((id) => (
            <Person key={id} id={id} />
          ))}
        </ul>
      )}
    </aside>
  );
}

function Person({ id }: { id: string }) {
  const name = useParticipantProperty(id, "user_name") as string | undefined;
  const owner = useParticipantProperty(id, "owner") as boolean | undefined;
  const local = useParticipantProperty(id, "local") as boolean | undefined;
  return (
    <li className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-neutral-900">
      <span className="truncate">{name ?? "Invité"}{local ? " (vous)" : ""}</span>
      {owner && <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-xs text-emerald-300">Professeur</span>}
    </li>
  );
}
