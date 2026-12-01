// Totv Retro Web - GPL-3.0-or-later
// Testes do contrato de plugin do Totv: manifesto gerado pelo build e checkContract. Sem Chrome nem ROMs.
// Validação oficial: se o repositório do Totv estiver disponível (TOTV_REGISTRY=<caminho do registry.js>, ou
// ../totv/server/plugins/registry.js ao lado deste repo), importa o validateManifest dele (nada é copiado para cá).
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildManifest } from '../scripts/manifest.mjs';
import { SUPPORTED_CONTRACT, checkContract } from '../src/contract.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${extra ? ' - ' + extra : ''}`); if (!ok) failures++; };

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const built = join(root, 'dist', 'totv-plugin.json');
check('dist/totv-plugin.json existe (rode npm run build)', existsSync(built));
const bytes = existsSync(built) ? readFileSync(built) : Buffer.from(JSON.stringify(buildManifest(pkg)));
const m = JSON.parse(bytes.toString('utf8'));

check('manifesto: igual ao gerado de package.json', JSON.stringify(m) === JSON.stringify(buildManifest(pkg)));
check('manifesto: versão = package.json', m.version === pkg.version);
const vtxt = existsSync(join(root, 'dist', 'version.txt')) ? readFileSync(join(root, 'dist', 'version.txt'), 'utf8') : '';
check('manifesto: versão = dist/version.txt', vtxt.startsWith(m.version + ' '), vtxt.trim());
check('manifesto: contract = SUPPORTED_CONTRACT', m.contract === SUPPORTED_CONTRACT);
check('manifesto: tamanho <= 16 KB', bytes.length <= 16 * 1024, `${bytes.length} bytes`);
const forbidden = ['main', 'entry', 'scripts', 'routes', 'icon', 'icons', 'url', 'path', 'headers', 'sql', 'env', 'command'];
check('manifesto: sem campos proibidos', forbidden.every((k) => !(k in m)));

// checkContract: ausente = 1; maior, zero, negativo e não inteiro são recusados
check('checkContract: ausente = 1 aceito', checkContract({}).ok && checkContract({}).contract === 1);
check('checkContract: null = 1 aceito', checkContract({ contract: null }).ok);
check('checkContract: contrato atual aceito', checkContract({ contract: SUPPORTED_CONTRACT }).ok);
check('checkContract: maior recusado', !checkContract({ contract: SUPPORTED_CONTRACT + 1 }).ok);
check('checkContract: 0, -1, 1.5 e "1" recusados', [0, -1, 1.5, '1', NaN].every((c) => !checkContract({ contract: c }).ok));

// validação oficial do Totv (importada, não copiada)
const regPath = resolve(process.env.TOTV_REGISTRY || join(root, '..', 'totv', 'server', 'plugins', 'registry.js'));
if (!existsSync(regPath)) {
  console.log(`SKIP validação do Totv: ${regPath} não encontrado (defina TOTV_REGISTRY)`);
} else {
  process.env.TOTV_DATA = process.env.TOTV_DATA || mkdtempSync(join(tmpdir(), 'totv-retro-web-'));  // o registry abre um SQLite
  const reg = await import(pathToFileURL(regPath).href);
  const ok = reg.validateManifest(bytes, 'totv-retro-web');
  check('Totv validateManifest aceita o manifesto', ok.ok, ok.reason || '');
  check('Totv: capacidade games.web preservada', ok.ok && ok.manifest.capabilities.includes('games.web'));
  const tampered = Buffer.from(JSON.stringify({ ...m, url: 'https://x.test' }));
  check('Totv: campo proibido seria recusado (sanidade do teste)', reg.validateManifest(tampered, 'totv-retro-web').reason === 'invalid_manifest');
  check('Totv: SUPPORTED_CONTRACT igual ao deste player', reg.SUPPORTED_CONTRACT === SUPPORTED_CONTRACT, `totv=${reg.SUPPORTED_CONTRACT} player=${SUPPORTED_CONTRACT}`);
}
console.log(failures ? `\n${failures} falha(s)` : '\ntodos os testes de contrato passaram');
process.exit(failures ? 1 : 0);
