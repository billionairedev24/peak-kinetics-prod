import type { Metadata } from "next"
import type React from "react"
import { AdminShell } from "./admin-shell"

export const metadata: Metadata = {
  title: { absolute: "Staff Login | Peak Kinetics" },
  description: "Peak Kinetics staff sign-in.",
  alternates: { canonical: null },
  robots: { index: false, follow: false },
}

export default function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>
}
