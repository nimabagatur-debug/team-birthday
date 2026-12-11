import { PhotoField } from "@/components/PhotoField";
import { ActionForm } from "@/components/ActionForm";
import { updateAccount } from "@/app/actions";
import { getViewer } from "@/lib/data";
import { ChangePassword } from "./ChangePassword";
import { displayLogin } from "@/lib/config";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const viewer = (await getViewer())!;
  return (
    <div className="container-page pt-10 max-w-2xl">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8">Account settings</h1>
      <ActionForm action={updateAccount} className="card p-6 sm:p-8 flex flex-col gap-5" submitLabel="Save changes">
        <div className="flex items-center gap-5">
          <div className="flex-1">
            <PhotoField name="avatar_path" folder={`avatars/${viewer.id}`} label="Profile picture" current={viewer.avatar} />
            <p className="text-xs text-ink-muted mt-1">It also shows on your birthday page and team card.</p>
          </div>
        </div>
        <div><label className="label" htmlFor="full_name">Display name</label><input id="full_name" name="full_name" className="input" defaultValue={viewer.full_name} /></div>
        <div className="text-sm text-ink-muted">Signed in as {displayLogin(viewer.email)} · {viewer.role === "admin" ? "Admin" : "Member"}</div>
      </ActionForm>
      <ChangePassword />
    </div>
  );
}
