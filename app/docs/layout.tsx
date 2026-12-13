import { Sidebar } from "@/components/Sidebar";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="docs">
      <Sidebar />
      <main className="doc">{children}</main>
    </div>
  );
}
