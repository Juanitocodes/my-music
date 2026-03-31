import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const sql = neon(process.env.DATABASE_URL!);
  const { id } = await params;
  await sql`DELETE FROM tracks WHERE id = ${Number(id)}`;
  return NextResponse.json({ success: true });
}
