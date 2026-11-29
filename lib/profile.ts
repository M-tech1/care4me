import type { UserProfile } from "@/types";

export function ageFromDob(dob: string | undefined, today: Date = new Date()): number | undefined {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return undefined;
  const [y, m, d] = dob.split("-").map(Number);
  const birth = new Date(y, m - 1, d);
  if (Number.isNaN(birth.getTime()) || birth > today) return undefined;

  let age = today.getFullYear() - y;
  const hadBirthday = today.getMonth() > m - 1 || (today.getMonth() === m - 1 && today.getDate() >= d);
  if (!hadBirthday) age -= 1;
  return age;
}

export function displayAge(profile: Pick<UserProfile, "dateOfBirth" | "age">, today: Date = new Date()): string | undefined {
  const fromDob = ageFromDob(profile.dateOfBirth, today);
  if (fromDob !== undefined) return String(fromDob);
  return profile.age?.trim() || undefined;
}
