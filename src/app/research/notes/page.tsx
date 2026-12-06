import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getAllNotes } from "@/lib/content";
import { NotesClient } from "@/components/pages/NotesClient";

export const metadata: Metadata = pageMeta("/research/notes", "Research Notes", "Structured chemistry study notes with proper chemical notation, equations and math, organised by topic.");

export default async function NotesPage() {
  const notes = await getAllNotes();
  return <NotesClient notes={notes} />;
}
