import { redirect } from "next/navigation";

// The admin area is the inbox, which asks for the password first.
export default function AdminPage() {
  redirect("/admin/inquiries");
}
