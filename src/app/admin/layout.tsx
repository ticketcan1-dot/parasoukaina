import type { Metadata } from "next";
import { DegradesPackshot } from "@/components/packshot";

export const metadata: Metadata = {
  title: { default: "Gestion", template: "%s | Gestion Nabd El Atlas" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <DegradesPackshot />
      {children}
    </>
  );
}
