import {
  getFirestore,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import { app } from "./config";
import type { Message, Conversation, UserProfile } from "@/types";

export const db = getFirestore(app);

export async function createConversation(uid: string, title: string): Promise<string> {
  const ref = await addDoc(collection(db, "conversations"), {
    uid,
    title,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateConversation(cid: string, title: string): Promise<void> {
  await updateDoc(doc(db, "conversations", cid), {
    title,
    updatedAt: serverTimestamp(),
  });
}

export async function addMessage(
  cid: string,
  msg: Pick<Message, "role" | "content" | "response" | "agentsUsed" | "isVoice">
): Promise<string> {
  const data: Record<string, unknown> = {
    role: msg.role,
    content: msg.content,
    ts: serverTimestamp(),
  };
  if (msg.response !== undefined) data.response = msg.response;
  if (msg.agentsUsed !== undefined) data.agentsUsed = msg.agentsUsed;
  if (msg.isVoice) data.isVoice = msg.isVoice;

  const ref = await addDoc(collection(db, "conversations", cid, "messages"), data);
  return ref.id;
}

export async function getMessages(cid: string): Promise<Message[]> {
  const snap = await getDocs(
    query(collection(db, "conversations", cid, "messages"), orderBy("ts", "asc"))
  );
  return snap.docs.map(d => {
    const data = d.data();
    return {
      id: d.id,
      role: data.role as Message["role"],
      content: data.content as string,
      response: data.response,
      agentsUsed: data.agentsUsed,
      isVoice: data.isVoice,
      ts: (data.ts as Timestamp | null)?.toDate() ?? new Date(),
    };
  });
}

export async function updateTipsRead(uid: string, tipsRead: string[]): Promise<void> {
  await setDoc(doc(db, "users", uid), { tipsRead }, { merge: true });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await setDoc(doc(db, "users", profile.uid), profile, { merge: true });
}

export async function getConversations(uid: string): Promise<Conversation[]> {
  const snap = await getDocs(
    query(collection(db, "conversations"), where("uid", "==", uid), orderBy("updatedAt", "desc"))
  );
  return snap.docs.map(d => {
    const data = d.data();
    return {
      id: d.id,
      uid: data.uid as string,
      title: data.title as string,
      createdAt: (data.createdAt as Timestamp | null)?.toDate() ?? new Date(),
      updatedAt: (data.updatedAt as Timestamp | null)?.toDate() ?? new Date(),
    };
  });
}
