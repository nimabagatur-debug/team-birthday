import { Avatar } from "@/components/Avatar";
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
          <Avatar name={viewer.full_name} src={viewer.avatar} size={80} />
          <div className="flex-1">
            <label className="label" htmlFor="avatar">Profile picture</label>
            <input id="avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="w-full min-w-0 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sand file:px-4 file:py-2 file:font-bold file:text-ink" />
          </div>
        </div>
        <div><label className="label" htmlFor="full_name">Display name</label><input id="full_name" name="full_name" className="input" defaultValue={viewer.full_name} /></div>
        <div className="text-sm text-ink-muted">Signed in as {displayLogin(viewer.email)} · {viewer.role === "admin" ? "Admin" : "Member"}</div>
      </ActionForm>
      <ChangePassword />
    </div>
  );
}
