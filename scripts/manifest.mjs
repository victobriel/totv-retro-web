// Totv Retro Web - GPL-3.0-or-later
// Gera o totv-plugin.json (docs/plugins.md §2 do Totv) a partir do package.json (única fonte da versão)
// e da constante SUPPORTED_CONTRACT de src/contract.js.
import { SUPPORTED_CONTRACT } from '../src/contract.js';

export function buildManifest(pkg) {
  return {
    contract: SUPPORTED_CONTRACT,
    id: 'totv-retro-web',
    name: 'Totv Retro Web',
    version: pkg.version,
    kind: 'web-bundle',
    capabilities: ['games.web'],
    requires: { totv: '>=0.4.0' },
    license: pkg.license,
    homepage: 'https://github.com/victobriel/totv-retro-web',
  };
}
