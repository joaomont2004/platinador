import "server-only";
import { env } from "@/env";
import { createSteamClient, type SteamClient } from "./client";
import { countSteamApiCall } from "./usage";

let client: SteamClient | undefined;

/** Cliente da Steam do servidor, com o contador diário ligado. */
export function steam(): SteamClient {
  client ??= createSteamClient({
    apiKey: env().STEAM_API_KEY,
    onApiCall: countSteamApiCall,
  });
  return client;
}
