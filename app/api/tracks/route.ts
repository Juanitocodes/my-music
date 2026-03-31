import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export async function GET() {
  const sql = neon(process.env.DATABASE_URL!);
  const tracks = await sql`SELECT * FROM tracks ORDER BY created_at DESC`;
  return NextResponse.json(tracks);
}

export async function POST(req: Request) {
  const sql = neon(process.env.DATABASE_URL!);
  const { title, artist, album, year, genre } = await req.json();

  if (!title?.trim() || !artist?.trim()) {
    return NextResponse.json({ error: "Title and artist are required" }, { status: 400 });
  }

  const [track] = await sql`
    INSERT INTO tracks (title, artist, album, year, genre)
    VALUES (${title.trim()}, ${artist.trim()}, ${album?.trim() || null}, ${year || null}, ${genre?.trim() || null})
    RETURNING *
  `;
  return NextResponse.json(track, { status: 201 });
}
