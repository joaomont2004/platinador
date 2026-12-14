"use client";

export type ProgressData =
  | { loggedIn: false }
  | { loggedIn: true; checked: number[]; unlocked: number[]; csrf: string };

const cache = new Map<number, Promise<ProgressData>>();

/** Uma requisição por jogo, compartilhada entre checklist e conquistas. */
export function loadProgress(appId: number): Promise<ProgressData> {
  let p = cache.get(appId);
  if (!p) {
    p = fetch(`/api/progress?appId=${appId}`, { credentials: "same-origin" })
      .then((r) => r.json() as Promise<ProgressData>)
      .catch(() => ({ loggedIn: false }) as const);
    cache.set(appId, p);
  }
  return p;
}
