export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** Without Supabase keys the site runs read-only on sample data. */
export const IS_DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;
/** Birthdays turn over at midnight in this time zone. */
export const TIME_ZONE = process.env.NEXT_PUBLIC_TIME_ZONE || "Asia/Ulaanbaatar";
export const MEDIA_BUCKET = "media";
export const MAX_UPLOAD_MB = 10;
export const MAX_FILES_PER_UPLOAD = 20;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const WISH_EMOJIS = ["❤️", "🎉", "🥳", "🎂", "👏", "😍"] as const;
/** The album covers this calendar year only (Jan 1 – Dec 31). */
export const ALBUM_YEAR = 2027;
/** Demo mode only: pretend today is this date (YYYY-MM-DD) to preview the site during 2027. */
export const DEMO_TODAY = process.env.NEXT_PUBLIC_DEMO_TODAY ?? "";
/** Logins are usernames; behind the scenes each one is stored as <username>@LOGIN_DOMAIN. No e-mail is ever sent there. */
export const LOGIN_DOMAIN = "team-birthday.local";
export const toLoginEmail = (username: string) => {
  const u = username.trim().toLowerCase();
  return u.includes("@") ? u : `${u}@${LOGIN_DOMAIN}`;
};
export const displayLogin = (email: string) => email.endsWith(`@${LOGIN_DOMAIN}`) ? email.slice(0, -LOGIN_DOMAIN.length - 1) : email;
