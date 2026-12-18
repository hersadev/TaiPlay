// Figuras de sistemas, seguridad y redes (bloque IV).
import { Caja, Flecha, Linea, Texto } from './base';

// ── RAID 0, 1 y 5 ────────────────────────────────────────────────────────
// Cada nivel: discos (x de cada uno) y, por filas, el bloque de cada disco.
const RAIDS = [
  { titulo: 'RAID 0 · reparto', xs: [15, 75], filas: [['1', '2'], ['3', '4'], ['5', '6']], texto: 'sin redundancia: un fallo\nlo pierde todo' },
  { titulo: 'RAID 1 · espejo', xs: [160, 220], filas: [['1', '1'], ['2', '2'], ['3', '3']], texto: 'tolera 1 fallo\nmitad de capacidad' },
  {
    titulo: 'RAID 5 · paridad',
    xs: [305, 362, 419],
    filas: [['1', '2', 'p'], ['3', 'p', '4'], ['p', '5', '6']],
    texto: 'tolera 1 fallo\npierde 1 disco de capacidad',
  },
];

export function Raid() {
  return (
    <>
      {RAIDS.map(({ titulo, xs, filas, texto }) => {
        const cx = (xs[0] + xs[xs.length - 1] + 50) / 2;
        return (
          <g key={titulo}>
            <Texto x={cx} y={18} tono="amarillo" fs={12} peso={700}>
              {titulo}
            </Texto>
            {xs.map((x, d) => (
              <g key={x}>
                <Caja x={x} y={40} w={50} h={112} r={8} />
                {filas.map((fila, i) => (
                  <Caja key={i} x={x + 5} y={50 + i * 32} w={40} h={26} r={3} fs={12} tono={fila[d] === 'p' ? 'morado' : 'azul'}>
                    {fila[d]}
                  </Caja>
                ))}
                <Texto x={x + 25} y={166} tono="tenue" fs={10}>
                  {`disco ${d + 1}`}
                </Texto>
              </g>
            ))}
            <Texto x={cx} y={197} fs={11}>
              {texto}
            </Texto>
          </g>
        );
      })}
    </>
  );
}

// ── Firma digital ────────────────────────────────────────────────────────
export function FirmaDigital() {
  return (
    <>
      <Texto x={235} y={14} tono="amarillo" fs={12} peso={700}>
        1 · Firmar (emisor)
      </Texto>
      <Caja x={10} y={34} w={90} h={34} fs={12}>
        Documento
      </Caja>
      <Caja x={190} y={34} w={90} h={34} tono="azul" fs={12}>
        Resumen
      </Caja>
      <Caja x={370} y={34} w={90} h={34} tono="morado" fs={12}>
        Firma
      </Caja>
      <Flecha puntos={[[100, 51], [190, 51]]} />
      <Texto x={145} y={41} tono="tenue" fs={10}>
        hash
      </Texto>
      <Flecha puntos={[[280, 51], [370, 51]]} tono="rojo" />
      <Texto x={325} y={33} tono="rojo" fs={10}>
        {'cifra con la\nclave privada'}
      </Texto>

      <Flecha puntos={[[55, 68], [55, 150]]} discontinua />
      <Flecha puntos={[[415, 68], [415, 150]]} discontinua />
      <Texto x={235} y={92} tono="tenue" fs={10}>
        documento y firma viajan juntos
      </Texto>
      <Linea x1={10} y1={114} x2={470} y2={114} tono="tenue" discontinua />

      <Texto x={235} y={132} tono="verde" fs={12} peso={700}>
        2 · Verificar (receptor)
      </Texto>
      <Caja x={10} y={150} w={90} h={34} fs={12}>
        Documento
      </Caja>
      <Caja x={190} y={150} w={90} h={34} tono="azul" fs={12}>
        Resumen
      </Caja>
      <Caja x={370} y={150} w={90} h={34} tono="morado" fs={12}>
        Firma
      </Caja>
      <Flecha puntos={[[100, 167], [190, 167]]} />
      <Texto x={145} y={157} tono="tenue" fs={10}>
        hash
      </Texto>
      <Flecha puntos={[[415, 184], [415, 235]]} tono="verde" />
      <Texto x={408} y={210} anchor="end" tono="verde" fs={10}>
        {'descifra con la\nclave pública'}
      </Texto>
      <Caja x={370} y={235} w={90} h={34} tono="azul" fs={12}>
        Resumen
      </Caja>
      <Flecha puntos={[[235, 184], [235, 235]]} />
      <Flecha puntos={[[370, 252], [290, 252]]} />
      <Caja x={180} y={235} w={110} h={34} tono="verde" fs={12}>
        ¿Coinciden?
      </Caja>
      <Texto x={235} y={288} tono="verde" fs={11}>
        sí: la firma es válida (autenticidad e integridad)
      </Texto>
    </>
  );
}

// ── OSI frente a TCP/IP ──────────────────────────────────────────────────
const OSI = [
  ['Aplicación', 'amarillo', ''],
  ['Presentación', 'amarillo', ''],
  ['Sesión', 'amarillo', ''],
  ['Transporte', 'verde', 'segmentos'],
  ['Red', 'azul', 'paquetes'],
  ['Enlace', 'morado', 'tramas'],
  ['Física', 'morado', 'bits'],
];
const TCPIP = [
  ['Aplicación', 'amarillo', 0, 3, 'HTTP · DNS\nSMTP · FTP'],
  ['Transporte', 'verde', 3, 1, 'TCP · UDP'],
  ['Internet', 'azul', 4, 1, 'IP · ICMP · ARP'],
  ['Acceso a red', 'morado', 5, 2, 'Ethernet · wifi\n(MAC)'],
];
const FILA = 38;
const Y0 = 26;

export function OsiTcpip() {
  return (
    <>
      <Texto x={94} y={12} peso={700} fs={12}>
        OSI
      </Texto>
      <Texto x={260} y={12} peso={700} fs={12}>
        TCP/IP
      </Texto>
      <Texto x={405} y={12} tono="tenue" fs={12}>
        ejemplos
      </Texto>
      {OSI.map(([nombre, tono, pdu], i) => {
        const y = Y0 + i * FILA;
        return (
          <g key={nombre}>
            <Caja x={10} y={y} w={168} h={FILA - 4} tono={tono} />
            <Texto x={20} y={y + 17} anchor="start" tono={tono} fs={12} peso={600}>
              {`${7 - i}  ${nombre}`}
            </Texto>
            {pdu && (
              <Texto x={170} y={y + 17} anchor="end" tono="tenue" fs={10}>
                {pdu}
              </Texto>
            )}
          </g>
        );
      })}
      {TCPIP.map(([nombre, tono, desde, filas, ejemplos]) => {
        const y = Y0 + desde * FILA;
        const h = filas * FILA - 4;
        return (
          <g key={nombre}>
            <Caja x={198} y={y} w={124} h={h} tono={tono} fs={12}>
              {nombre}
            </Caja>
            <Texto x={405} y={y + h / 2} fs={11}>
              {ejemplos}
            </Texto>
          </g>
        );
      })}
    </>
  );
}
