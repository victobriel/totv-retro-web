// Totv Retro Web - GPL-3.0-or-later
// Versão do contrato de plugin do Totv que este player conhece (docs/plugins.md §7). Única fonte: o build
// (scripts/manifest.mjs) escreve esta mesma constante no totv-plugin.json.
export const SUPPORTED_CONTRACT = 1;

/** Contrato pedido pelo init do Totv. Ausente = 1 (Totv antigo). Retorna { ok, contract }. */
export function checkContract(init) {
  const raw = init && init.contract;
  const contract = raw === undefined || raw === null ? 1 : raw;
  // inválido (não inteiro, < 1) também é recusado: não tenta adivinhar
  const ok = Number.isInteger(contract) && contract >= 1 && contract <= SUPPORTED_CONTRACT;
  return { ok, contract };
}
