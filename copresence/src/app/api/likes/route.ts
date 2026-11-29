import { after, NextResponse } from "next/server";
import { changeLikes, getLikes } from "@/lib/likes";

const TYPES = new Set(["writings", "blog", "post", "project"]);

function isValid(id: unknown, type: unknown): id is string {
  return (
    typeof id === "string" &&
    id.length > 0 &&
    id.length <= 200 &&
    typeof type === "string" &&
    TYPES.has(type)
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const type = searchParams.get("type");

  if (!isValid(id, type)) {
    return NextResponse.json({ error: "Missing id or type" }, { status: 400 });
  }

  try {
    const likes = await getLikes(type as string, id);
    return NextResponse.json(
      { likes },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("likes: failed to read", error);
    return NextResponse.json({ error: "Failed to fetch likes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { id, type, action } = await request.json();

    if (!isValid(id, type) || (action !== "like" && action !== "unlike")) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { likes, persist } = await changeLikes(type, id, action === "like" ? 1 : -1);
    // Answer from memory right away; the Firestore write finishes after the response.
    after(() => persist);
    return NextResponse.json({ likes });
  } catch (error) {
    console.error("likes: failed to update", error);
    return NextResponse.json({ error: "Failed to update likes" }, { status: 500 });
  }
}
