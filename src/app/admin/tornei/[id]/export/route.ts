import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { buildExportRows, EXPORT_HEADERS } from "@/lib/export-tournament";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireAdmin();
  const { id } = await params;
  const tournament = await prisma.tournament.findUniqueOrThrow({ where: { id } });
  const rows = await buildExportRows(id);

  const format = request.nextUrl.searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const fileBase = tournament.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase();

  if (format === "csv") {
    const csv = [EXPORT_HEADERS, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileBase}.csv"`,
      },
    });
  }

  const sheet = XLSX.utils.aoa_to_sheet([[...EXPORT_HEADERS], ...rows]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Export");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${fileBase}.xlsx"`,
    },
  });
}
