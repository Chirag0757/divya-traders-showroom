import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { clearServerApiCache } from "@/lib/server-cache";

export async function POST() {
  clearServerApiCache();
  revalidatePath("/", "layout");
  return NextResponse.json({ revalidated: true });
}
