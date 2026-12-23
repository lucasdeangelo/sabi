/** Nome próprio do cookie: outros apps com Supabase no mesmo endereço (localhost) não derrubam a sessão. O navegador não usa o Supabase direto, então o script da página não precisa lê-lo. */
export const COOKIE_SESSAO = { name: "saber-facil-sessao", httpOnly: true };

/**
 * O React guarda a resposta de fetch repetido na mesma tela, e uma leitura feita depois de gravar
 * voltaria com o valor antigo. Um pedido com "signal" fica fora dessa memória.
 */
export const semMemoria: typeof fetch = (entrada, init) => fetch(entrada, { ...init, signal: init?.signal ?? new AbortController().signal });
