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
  deleteDoc,
  writeBatch,
  Timestamp,
} from "firebase/firestore";
import { app } from "./config";
import type { Message, Conversation, UserProfile } from "@/types";
import { CONSENT_VERSION } from "@/lib/legal";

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

export async function recordConsent(
  uid: string,
  details?: Partial<Pick<UserProfile, "fullName" | "email" | "phone">>
): Promise<void> {
  await setDoc(
    doc(db, "users", uid),
    { uid, ...details, consentVersion: CONSENT_VERSION, consentedAt: serverTimestamp() },
    { merge: true }
  );
}

function serialize(value: unknown): unknown {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, serialize(v)]));
  }
  return value;
}

export async function exportUserData(uid: string): Promise<Record<string, unknown>> {
  const profileSnap = await getDoc(doc(db, "users", uid));
  const convSnap = await getDocs(query(collection(db, "conversations"), where("uid", "==", uid)));

  const conversations = await Promise.all(convSnap.docs.map(async c => {
    const msgs = await getDocs(query(collection(db, "conversations", c.id, "messages"), orderBy("ts", "asc")));
    return { id: c.id, ...(serialize(c.data()) as object), messages: msgs.docs.map(m => ({ id: m.id, ...(serialize(m.data()) as object) })) };
  }));

  return {
    exportedAt: new Date().toISOString(),
    profile: profileSnap.exists() ? serialize(profileSnap.data()) : null,
    conversations,
  };
}

const BATCH_LIMIT = 450;

// Messages must be deleted before their parent conversation: the security rule for messages reads the parent's uid.
export async function deleteAllUserData(uid: string): Promise<void> {
  const convSnap = await getDocs(query(collection(db, "conversations"), where("uid", "==", uid)));

  for (const c of convSnap.docs) {
    const msgs = await getDocs(collection(db, "conversations", c.id, "messages"));
    for (let i = 0; i < msgs.docs.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      msgs.docs.slice(i, i + BATCH_LIMIT).forEach(m => batch.delete(m.ref));
      await batch.commit();
    }
    await deleteDoc(c.ref);
  }

  await deleteDoc(doc(db, "users", uid));
}
