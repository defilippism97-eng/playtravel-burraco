"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileNav({
  isAuthenticated,
  isAdmin,
  signOutAction,
}: {
  isAuthenticated: boolean;
  isAdmin: boolean;
  signOutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-brand-cream hover:bg-brand-cream/10 hover:text-brand-cream sm:hidden"
          aria-label="Menu"
        >
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-64">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          <Link
            href="/tornei"
            className="rounded-md px-3 py-2 text-sm hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Tornei
          </Link>
          <Link
            href="/vacanze"
            className="rounded-md px-3 py-2 text-sm hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Vacanze
          </Link>
          <Link
            href="/galleria"
            className="rounded-md px-3 py-2 text-sm hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Galleria
          </Link>
          <Link
            href="/chi-siamo"
            className="rounded-md px-3 py-2 text-sm hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Chi siamo
          </Link>
          <Link
            href="/contatti"
            className="rounded-md px-3 py-2 text-sm hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Contatti
          </Link>
          <Link
            href="/unisciti-a-noi"
            className="rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Unisciti a noi
          </Link>
          {isAuthenticated && (
            <Link
              href="/account/rubrica"
              className="rounded-md px-3 py-2 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              La mia rubrica
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              className="rounded-md px-3 py-2 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              Amministrazione
            </Link>
          )}
          {isAuthenticated ? (
            <form action={signOutAction} className="px-3 py-2">
              <Button type="submit" variant="outline" size="sm" className="w-full">
                Esci
              </Button>
            </form>
          ) : (
            <Link
              href="/login"
              className="mx-3 mt-1 rounded-md bg-primary px-3 py-2 text-center text-sm text-primary-foreground"
              onClick={() => setOpen(false)}
            >
              Accedi
            </Link>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
