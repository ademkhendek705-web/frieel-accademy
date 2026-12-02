import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

const DAILY = "https://api.daily.co/v1";
const dailyFetch = (path: string, body: unknown) =>
  fetch(`${DAILY}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.DAILY_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

export async function POST(req: Request) {
  try {
    // 1. Vérifier l'identité (jeton Firebase envoyé par le client)
    const idToken = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!idToken) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
    const decoded = await adminAuth.verifyIdToken(idToken);

    // 2. Charger profil + session
    const { sessionId } = await req.json();
    const [userSnap, sessionSnap] = await Promise.all([
      adminDb.doc(`users/${decoded.uid}`).get(),
      adminDb.doc(`sessions/${sessionId}`).get(),
    ]);
    if (!sessionSnap.exists) return NextResponse.json({ error: "Session introuvable" }, { status: 404 });

    const user = userSnap.data();
    const session = sessionSnap.data()!;
    const isTeacher = user?.role === "teacher" && session.teacherId === decoded.uid;

    // TODO : pour un cours payant, vérifier ici l'inscription
    // (ex. enrollments/{courseId}_{uid} doit exister) avant de continuer.

    // 3. Créer la salle Daily si elle n'existe pas encore (privée, expire 4 h après la fin prévue)
    const roomName = `frieel-${sessionId}`;
    if (!session.dailyRoomName) {
      const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 6;
      const res = await dailyFetch("/rooms", {
        name: roomName,
        privacy: "private",
        properties: { exp, enable_screenshare: true, enable_chat: false, enable_prejoin_ui: false },
      });
      if (!res.ok && res.status !== 400) throw new Error("Création de la salle impossible");
      // 400 = la salle existe déjà : on continue
      await sessionSnap.ref.update({ dailyRoomName: roomName });
    }

    // 4. Jeton de réunion : le prof est « owner », l'étudiant non
    const tokenRes = await dailyFetch("/meeting-tokens", {
      properties: {
        room_name: roomName,
        user_id: decoded.uid,
        user_name: user?.displayName ?? decoded.email ?? "Participant",
        is_owner: isTeacher,
        enable_screenshare: true,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 6,
      },
    });
    if (!tokenRes.ok) throw new Error("Jeton Daily refusé");
    const { token } = await tokenRes.json();

    const domain = process.env.NEXT_PUBLIC_DAILY_DOMAIN; // ex. "frieel"
    return NextResponse.json({
      url: `https://${domain}.daily.co/${roomName}`,
      token,
      isTeacher,
      title: session.title,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
