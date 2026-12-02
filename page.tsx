"use client";
import { useParams } from "next/navigation";
import LiveRoom from "@/components/live/LiveRoom";

export default function LivePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  return <LiveRoom sessionId={sessionId} />;
}
