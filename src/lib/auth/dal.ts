import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getSessionUser, type SessionUser } from "./session";

type Role = SessionUser["role"];
const RANK: Record<Role, number> = { user: 0, editor: 1, admin: 2 };

/** Usuário logado (ou null), lido uma vez por requisição. */
export const getCurrentUser = cache(getSessionUser);

/** Exige login; sem sessão, manda para o login da Steam. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/steam");
  return user;
}

/** Exige papel mínimo (admin passa em tudo que editor passa). */
export async function requireRole(role: Role): Promise<SessionUser> {
  const user = await requireUser();
  if (RANK[user.role] < RANK[role]) redirect("/");
  return user;
}

export function hasRole(user: Pick<SessionUser, "role">, role: Role): boolean {
  return RANK[user.role] >= RANK[role];
}
