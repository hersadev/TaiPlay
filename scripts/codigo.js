// Gestiona los códigos de acceso (src/data/codigos.js):
//   npm run codigo -- <nombre>                 crea un código nuevo
//   npm run codigo -- TAI-XXXX-XXXX <nombre>   cambia el nombre de un código
//   npm run codigo -- --quitar <código|nombre>  le quita el acceso
// En codigos.js solo queda el hash del código y su nombre cifrado; los
// códigos en claro se apuntan en codigos.local (fuera de git), que es tu
// lista de quién tiene cada uno.
import { randomBytes, randomInt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cifrarNombre, generarCodigo, hashCodigo, normalizar } from '../src/utils/acceso.js';
import { CODIGOS } from '../src/data/codigos.js';

const FICHERO = new URL('../src/data/codigos.js', import.meta.url);
const LOCAL = new URL('../codigos.local', import.meta.url);
const hoy = new Date().toISOString().slice(0, 10);

// codigos.local: una línea «código<TAB>nombre<TAB>fecha» por código.
const local = existsSync(LOCAL)
  ? readFileSync(LOCAL, 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t'))
  : [];
const esCodigo = (s) => /^TAI[A-Z0-9]{8}$/.test(normalizar(s));

function guardar(codigos) {
  const lineas = codigos.map((c) => `  { hash: '${c.hash}', iv: '${c.iv}', nombre: '${c.nombre}' },`);
  const texto = readFileSync(FICHERO, 'utf8').replace(/export const CODIGOS = \[[\s\S]*$/, `export const CODIGOS = [\n${lineas.join('\n')}\n];\n`);
  writeFileSync(FICHERO, texto);
  writeFileSync(LOCAL, local.map((l) => l.join('\t')).join('\n') + '\n');
}

const entrada = (codigo, nombre) => {
  const iv = randomBytes(4).toString('hex');
  return { hash: hashCodigo(codigo), iv, nombre: cifrarNombre(codigo, nombre, iv) };
};

function salir(mensaje) {
  console.error(mensaje);
  process.exit(1);
}

const args = process.argv.slice(2);

if (args[0] === '--quitar') {
  const buscado = args.slice(1).join(' ').trim();
  const fila = esCodigo(buscado)
    ? local.find(([c]) => normalizar(c) === normalizar(buscado)) ?? [buscado, '?']
    : local.find(([, n]) => n.toLowerCase() === buscado.toLowerCase());
  if (!fila) salir(`No hay ningún código de «${buscado}» en codigos.local.`);
  const hash = hashCodigo(fila[0]);
  if (!CODIGOS.some((c) => c.hash === hash)) salir(`${fila[0]} no está en src/data/codigos.js.`);
  local.splice(local.indexOf(fila), 1);
  guardar(CODIGOS.filter((c) => c.hash !== hash));
  console.log(`Quitado ${fila[0]} (${fila[1]}). Despliega para que deje de funcionar.`);
} else if (args.length >= 2 && esCodigo(args[0])) {
  const [codigo, ...resto] = args;
  const nombre = resto.join(' ').trim();
  const hash = hashCodigo(codigo);
  const i = CODIGOS.findIndex((c) => c.hash === hash);
  if (i < 0) salir(`${codigo} no está en src/data/codigos.js.`);
  const fila = local.find(([c]) => normalizar(c) === normalizar(codigo));
  if (fila) fila[1] = nombre;
  else local.push([codigo, nombre, hoy]);
  guardar(CODIGOS.map((c, j) => (j === i ? entrada(codigo, nombre) : c)));
  console.log(`${codigo} ahora es de «${nombre}». Despliega para que el aviso salga con ese nombre.`);
} else {
  const nombre = args.join(' ').trim();
  if (!nombre) salir('Uso: npm run codigo -- <nombre> | <código> <nombre> | --quitar <código|nombre>');
  let codigo;
  do codigo = generarCodigo(randomInt);
  while (CODIGOS.some((c) => c.hash === hashCodigo(codigo)));
  local.push([codigo, nombre, hoy]);
  guardar([...CODIGOS, entrada(codigo, nombre)]);
  console.log(`Código para «${nombre}»: ${codigo}`);
  console.log('Añadido a src/data/codigos.js y apuntado en codigos.local. Despliega para activarlo.');
}
