"use server";

import { redirect } from "next/navigation";
import { requireUser } from "./dal";
import { deleteAllSessions, deleteCurrentSession } from "./session";

// Server Actions já checam Origin vs Host (proteção CSRF do Next).

export async function logout() {
  await deleteCurrentSession();
  redirect("/");
}

export async function logoutEverywhere() {
  const user = await requireUser();
  await deleteAllSessions(user.id);
  redirect("/");
}
