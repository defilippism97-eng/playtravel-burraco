import { Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/page-content";
import {
  uniscitiContentSchema,
  defaultUniscitiContent,
} from "@/lib/validation/page-content";
import { MembershipForm } from "./membership-form";

export const metadata = {
  title: "Unisciti a noi",
};

export default async function UniscitiANoiPage() {
  const [content, documents] = await Promise.all([
    getPageContent("UNISCITI_A_NOI", uniscitiContentSchema, defaultUniscitiContent),
    prisma.membershipDocument.findMany({ orderBy: { order: "asc" } }),
  ]);
  const benefits = content.benefits
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
          {content.title}
        </h1>
        {content.intro && (
          <p className="text-muted-foreground">{content.intro}</p>
        )}
        {content.feeAnnual && (
          <p className="text-sm font-medium">
            Quota associativa: {content.feeAnnual}
          </p>
        )}
      </div>

      {benefits.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {benefits.map((b) => (
            <li key={b} className="flex items-center gap-2 rounded-md border p-3 text-sm">
              <Star className="size-4 shrink-0 text-brand-gold" />
              {b}
            </li>
          ))}
        </ul>
      )}

      <div>
        <h2 className="mb-4 text-lg font-medium">Modulo di tesseramento</h2>
        <MembershipForm
          iban={content.iban}
          beneficiario={content.beneficiario}
          causaleNote={content.causaleNote}
          documents={documents.map((d) => ({ label: d.label, url: d.url }))}
        />
      </div>
    </div>
  );
}
