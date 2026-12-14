import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "@/env";
import * as schema from "./schema";

function createDb() {
  return drizzle({ client: neon(env().DATABASE_URL), schema });
}

type Db = ReturnType<typeof createDb>;
let instance: Db | undefined;

/**
 * Conexão criada só no primeiro uso, para o build (que importa as rotas sem
 * as variáveis de ambiente) não exigir DATABASE_URL.
 */
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    instance ??= createDb();
    return Reflect.get(instance, prop, instance);
  },
});
