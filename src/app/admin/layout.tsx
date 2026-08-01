import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="border-b bg-muted/30">
        <nav className="mx-auto flex max-w-3xl gap-4 px-4 py-3 text-sm">
          <Link href="/admin" className="font-medium">
            Dashboard
          </Link>
          <Link href="/admin/utenti" className="text-muted-foreground">
            Utenti
          </Link>
          <Link href="/admin/tornei" className="text-muted-foreground">
            Tornei
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
