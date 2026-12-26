import { z } from "zod";

// host.docker.internal: o app no Docker falando com o Supabase local da mesma máquina.
const HTTP_LOCAL = ["localhost", "127.0.0.1", "host.docker.internal"];

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url().refine((value) => {
    const url = new URL(value);
    return url.protocol === "https:" || (url.protocol === "http:" && HTTP_LOCAL.includes(url.hostname));
  }, "Use HTTPS ou HTTP local."),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

const opcional = z.string().min(1).optional();

export const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: opcional,
  APP_URL: z.url().optional(),
  CRON_SECRET: z.string().min(24).optional(),
  ANTHROPIC_API_KEY: opcional,
  YOUTUBE_KEY: opcional,
  OPENALEX_KEY: opcional,
  USER_AGENT: opcional,
  /** "1": trilha salva aparece em Explorar para todas as contas (uso em casa). */
  TRILHAS_ABERTAS: opcional,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getPublicEnv() {
  const lido = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  if (!lido.success) throw new Error(`Configuração pública inválida: ${z.prettifyError(lido.error)}`);
  return lido.data;
}
