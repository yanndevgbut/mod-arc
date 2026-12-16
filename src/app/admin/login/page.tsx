import { redirect } from "next/navigation";

/** The public auth screen now handles both members and admins. */
export default function AdminLoginPage() {
  redirect("/login?next=/admin");
}
