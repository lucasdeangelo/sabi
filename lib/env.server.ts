import "server-only";

import { z } from "zod";

import { serverEnvSchema, type ServerEnv } from "@/lib/env";

const KEYS = Object.keys(serverEnvSchema.shape) as (keyof ServerEnv)[];

export class ConfigurationError extends Error {
  constructor(public readonly variable: string) {
    super(`Variável de ambiente ausente: ${variable}`);
    this.name = "ConfigurationError";
  }
}

export function getServerEnv(): ServerEnv {
  // Texto vazio no .env significa "não configurado".
  const lido = serverEnvSchema.safeParse(Object.fromEntries(KEYS.map((k) => [k, process.env[k] || undefined])));
  if (!lido.success) throw new Error(`Configuração do servidor inválida: ${z.prettifyError(lido.error)}`);
  return lido.data;
}

export const trilhasAbertas = () => getServerEnv().TRILHAS_ABERTAS === "1";

export function requireServerEnv<K extends keyof ServerEnv>(key: K): NonNullable<ServerEnv[K]> {
  const value = getServerEnv()[key];
  if (!value) throw new ConfigurationError(key);
  return value as NonNullable<ServerEnv[K]>;
}
