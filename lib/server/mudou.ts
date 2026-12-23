import "server-only";

import { revalidatePath } from "next/cache";

/**
 * Chame em toda ação que grava algo. O navegador guarda as telas visitadas para abrir na hora; isto joga fora
 * as antigas e já devolve a atual com dados novos, na mesma resposta.
 */
export const mudou = () => revalidatePath("/", "layout");
