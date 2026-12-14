import { connection, type NextRequest } from "next/server";
import { handleImport } from "@/lib/progress/handlers";
import { progressDeps } from "@/lib/progress/server";

/** Importa o progresso de visitante (localStorage): { itemIds: number[] }. */
export async function POST(request: NextRequest) {
  await connection();
  return handleImport(request, progressDeps);
}
