import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/questions", label: "Questions" },
  { href: "/admin/exams", label: "Exams" },
  { href: "/admin/students", label: "Students" },
  { href: "/admin/results", label: "Results" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/student/dashboard");

  return (
    <div className="min-h-screen">
      <Navbar user={user} links={links} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
