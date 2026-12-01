import { NextResponse, type NextRequest } from "next/server";
import { getStaff, PERMS } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";

/** CSV export of leads for staff with lead access. Formula-injection safe. */
export async function GET(req: NextRequest) {
  const staff = await getStaff();
  if (!staff || !PERMS.leads.includes(staff.role)) return new NextResponse("Forbidden", { status: 403 });
  const db = await serverClient();
  let q = db
    .from("leads")
    .select("created_at,form,status,name,email,phone,company,country,service,budget,timeline,message,source_path,utm")
    .order("created_at", { ascending: false })
    .limit(5000);
  const status = req.nextUrl.searchParams.get("status");
  const form = req.nextUrl.searchParams.get("form");
  if (status) q = q.eq("status", status);
  if (form) q = q.eq("form", form);
  const { data, error } = await q;
  if (error) return new NextResponse(error.message, { status: 500 });

  const cols = ["created_at", "form", "status", "name", "email", "phone", "company", "country", "service", "budget", "timeline", "message", "source_path", "utm"];
  const cell = (v: unknown) => {
    let s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...(data ?? []).map((r) => cols.map((c) => cell((r as Record<string, unknown>)[c])).join(","))].join("\r\n");
  return new NextResponse(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="trd-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
