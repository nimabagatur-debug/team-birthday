import type { Album, Department, Employee, Photo, Viewer, Wish, UserRow, Invite } from "./types";
import { TEAM } from "./team";

/** Free Unsplash photos (Unsplash License). Swap for your own team photos any time. */
const U = (id: string) => `https://unsplash.com/photos/${id}/download?w=1200`;
const POOL: [string, number, number][] = [
  ["Su4RcqTMke8", 4, 5], ["4V0esVrE9fM", 2, 3], ["A8edFHZtMxE", 3, 2], ["iXKzHecP4dQ", 4, 5],
  ["E9ANYNkN4Sc", 2, 3], ["3JVEqrIBbtY", 1, 1], ["sQoIRY84a2E", 3, 4], ["--Hofe4UxZ8", 4, 3],
  ["Mq6Apg7P6oA", 2, 3], ["GZ44SmEfMps", 3, 2], ["xFXTW1Nk2qI", 4, 5], ["KrCQKUOTX-8", 3, 4],
  ["_sjD87tTZTk", 3, 2], ["9s1NcibtUrA", 1, 1], ["jbTugjs6o2c", 3, 2], ["6KX5uP0sMAw", 2, 3],
];
export const HERO_PHOTOS = POOL.slice(0, 8).map(([id, w, h]) => ({ src: U(id), w, h }));

export const demoDepartments: Department[] = [{ id: "d-tx", name: "Transmission Team", color: "#FFE3D8" }];

export function demoEmployees(): Employee[] {
  return TEAM.map(([key, name, m, d]) => ({
    id: key, full_name: name, job_title: null, email: null, bio: null,
    birth_month: m, birth_day: d, photo: null, photo_path: null, department: demoDepartments[0],
  }));
}

// No albums, photos or wishes yet — they are created by the team after each birthday.
export function demoAlbums(): Album[] { return []; }
export function demoPhotos(_albumId?: string): Photo[] { void _albumId; return []; }
export function demoWishes(_employeeId: string, _year: number): Wish[] { void _employeeId; void _year; return []; }

export const demoViewer: Viewer = { id: "demo-user", email: "demo@example.com", full_name: "Demo Admin", avatar: null, role: "admin", employee_id: null };

export const demoUsers: UserRow[] = [
  { id: "demo-user", email: "demo@example.com", full_name: "Demo Admin", role: "admin", employee_id: null, created_at: new Date().toISOString() },
];
export const demoInvites: Invite[] = [];
