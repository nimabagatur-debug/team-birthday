export type Role = "admin" | "member";

export interface Department { id: string; name: string; color: string }

export interface Employee {
  id: string;
  full_name: string;
  job_title: string | null;
  email: string | null;
  bio: string | null;
  birth_month: number;
  birth_day: number;
  photo: string | null; // resolved, displayable URL
  photo_path: string | null; // raw stored value
  department: Department | null;
}

export interface Viewer {
  id: string;
  email: string;
  full_name: string;
  avatar: string | null;
  role: Role;
  employee_id: string | null;
}

export interface Album {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  celebration_date: string; // YYYY-MM-DD
  cover: string | null;
  cover_path: string | null;
  photo_count: number;
  employee: Employee;
}

export interface Photo {
  id: string;
  album_id: string;
  src: string;
  path: string | null; // storage path, null for external
  caption: string | null;
  width: number | null;
  height: number | null;
  uploaded_by: string | null;
  uploader_name: string | null;
  created_at: string;
  likes: number;
  liked: boolean;
  album_title?: string;
  album_slug?: string;
}

export interface Wish {
  id: string;
  employee_id: string;
  year: number;
  message: string;
  handwritten: boolean;
  created_at: string;
  author_id: string | null;
  author_name: string;
  author_avatar: string | null;
  reactions: { emoji: string; count: number; mine: boolean }[];
}

export interface UserRow {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  employee_id: string | null;
  created_at: string;
}

export interface Invite { email: string; role: Role; created_at: string }

export type ActionResult = { ok: true; demo?: boolean; message?: string } | { ok: false; error: string };
