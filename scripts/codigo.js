// Crea un código de acceso nuevo: `npm run codigo -- <nota>`.
// Añade su hash a src/data/codigos.js y apunta el código en claro en
// codigos.local (fuera de git) para que sepas cuál diste a quién.
import { randomInt } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { generarCodigo, hashCodigo } from '../src/utils/acceso.js';
import { CODIGOS } from '../src/data/codigos.js';

const nota = process.argv.slice(2).join(' ').trim();
if (!nota) {
  console.error('Uso: npm run codigo -- <nota>   (un alias, la nota se publica)');
  process.exit(1);
}

let codigo;
do codigo = generarCodigo(randomInt);
while (CODIGOS.some((c) => c.hash === hashCodigo(codigo)));

const fichero = new URL('../src/data/codigos.js', import.meta.url);
const linea = `  { nota: ${JSON.stringify(nota)}, hash: '${hashCodigo(codigo)}' },\n`;
writeFileSync(fichero, readFileSync(fichero, 'utf8').replace(/\n\];\s*$/, `\n${linea}];\n`));
appendFileSync(new URL('../codigos.local', import.meta.url), `${codigo}\t${nota}\t${new Date().toISOString().slice(0, 10)}\n`);

console.log(`Código para «${nota}»: ${codigo}`);
console.log('Añadido a src/data/codigos.js y apuntado en codigos.local. Despliega para activarlo.');
