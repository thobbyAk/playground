import { randomUUID } from "crypto";
import { createClient } from "redis";

interface Session {
  accessToken: string;
  refreshToken: string;
}


// Each session is a Redis hash at `session:<id>` that expires on its own,
// after the same 7 days as the refresh token.
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

type RedisClient = ReturnType<typeof createClient>;
let client: RedisClient | undefined;

// Called once at startup, before the server accepts requests. The client is
// created here (not at import time) so REDIS_URL is read after dotenv has run.
export async function connectSessionStore(): Promise<void> {
  const url = process.env.REDIS_URL;
  if (!url) {
    throw new Error("REDIS_URL environment variable is required");
  }
  client = createClient({ url });
  client.on("error", (err) => console.error("[bff] redis error:", err.message));
  await client.connect();
}

function redis(): RedisClient {
  if (!client) {
    throw new Error("session store used before connectSessionStore()");
  }
  return client;
}

const key = (sessionId: string) => `session:${sessionId}`;

export async function createSession(accessToken: string, refreshToken: string): Promise<string> {
  const sessionId = randomUUID();
  // multi() sends both commands as one unit, so a crash in between can't
  // leave a session without an expiry.
  await redis()
    .multi()
    .hSet(key(sessionId), { accessToken, refreshToken })
    .expire(key(sessionId), SESSION_TTL_SECONDS)
    .exec();
  return sessionId;
}

export async function getSession(sessionId: string): Promise<Session | undefined> {
  // HGETALL on a missing key returns an empty object.
  const session = await redis().hGetAll(key(sessionId));
  if (!session.accessToken || !session.refreshToken) {
    return undefined;
  }
  return { accessToken: session.accessToken, refreshToken: session.refreshToken };
}

export async function updateAccessToken(sessionId: string, accessToken: string): Promise<void> {
  // Only touch sessions that still exist, so a refresh that races with a
  // logout can't bring a deleted session back.
  if (await redis().exists(key(sessionId))) {
    await redis().hSet(key(sessionId), "accessToken", accessToken);
  }
}

export async function deleteSession(sessionId: string): Promise<void> {
  await redis().del(key(sessionId));
}
