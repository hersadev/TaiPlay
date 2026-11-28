// Normas del bloque I que conviene leer en su texto oficial, por tema. En
// este bloque las preguntas copian casi literalmente artículos concretos
// («Según el artículo 64 de la Constitución…»), así que la ficha da el mapa
// y la norma, el detalle. Cada id se ha comprobado en el BOE (título y
// fecha); los reglamentos europeos llevan el id DOUE-L con que los publica
// el BOE. `leer`, cuando está, dice qué parte basta para el tema.

export const boeUrl = (id) =>
  id.startsWith('DOUE-L') ? `https://www.boe.es/buscar/doc.php?id=${id}` : `https://www.boe.es/buscar/act.php?id=${id}`;

const CE = 'BOE-A-1978-31229';
const L39 = 'BOE-A-2015-10565';
const RD203 = 'BOE-A-2021-5032';

export const NORMAS = {
  B1T01: [
    { nombre: 'Constitución Española', id: CE, leer: 'Título Preliminar (arts. 1-9), Título I (arts. 10-55) y Título II, de la Corona (arts. 56-65).' },
    { nombre: 'Ley Orgánica 4/1981, de los estados de alarma, excepción y sitio', id: 'BOE-A-1981-12774' },
  ],
  B1T02: [
    { nombre: 'Constitución Española', id: CE, leer: 'Título III, de las Cortes Generales (arts. 66-96), art. 54 y Título IX, del Tribunal Constitucional (arts. 159-165).' },
    { nombre: 'Ley Orgánica 2/1979, del Tribunal Constitucional', id: 'BOE-A-1979-23709' },
    { nombre: 'Ley Orgánica 3/1981, del Defensor del Pueblo', id: 'BOE-A-1981-10325' },
  ],
  B1T03: [
    { nombre: 'Constitución Española', id: CE, leer: 'Título IV, del Gobierno (arts. 97-107), y Título V, de sus relaciones con las Cortes (arts. 108-116).' },
    { nombre: 'Ley 50/1997, del Gobierno', id: 'BOE-A-1997-25336' },
  ],
  B1T04: [
    { nombre: 'Texto refundido del Estatuto Básico del Empleado Público (RDL 5/2015)', id: 'BOE-A-2015-11719' },
    { nombre: 'Ley 53/1984, de Incompatibilidades del personal al servicio de las Administraciones Públicas', id: 'BOE-A-1985-151' },
    { nombre: 'Ley 19/2013, de transparencia, acceso a la información pública y buen gobierno', id: 'BOE-A-2013-12887' },
  ],
  B1T05: [
    { nombre: 'Ley Orgánica 3/2007, para la igualdad efectiva de mujeres y hombres', id: 'BOE-A-2007-6115' },
    { nombre: 'Ley Orgánica 1/2004, de Medidas de Protección Integral contra la Violencia de Género', id: 'BOE-A-2004-21760' },
    { nombre: 'Ley 15/2022, integral para la igualdad de trato y la no discriminación', id: 'BOE-A-2022-11589' },
    { nombre: 'Ley 4/2023, para la igualdad real y efectiva de las personas trans y de los derechos de las personas LGTBI', id: 'BOE-A-2023-5366' },
    { nombre: 'Texto refundido de la Ley General de derechos de las personas con discapacidad (RDL 1/2013)', id: 'BOE-A-2013-12632' },
    { nombre: 'Ley 39/2006, de Promoción de la Autonomía Personal y Atención a las personas en situación de dependencia', id: 'BOE-A-2006-21990' },
  ],
  B1T06: [
    { nombre: 'Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico', id: 'BOE-A-2002-13758' },
    { nombre: 'Reglamento (UE) 910/2014 (eIDAS)', id: 'DOUE-L-2014-81822' },
    { nombre: 'Reglamento (UE) 2024/1183 (eIDAS 2: marco europeo de identidad digital)', id: 'DOUE-L-2024-80608' },
    { nombre: 'Ley 6/2020, reguladora de determinados aspectos de los servicios electrónicos de confianza', id: 'BOE-A-2020-14046' },
    { nombre: 'Real Decreto 255/2025, por el que se regula el Documento Nacional de Identidad', id: 'BOE-A-2025-6601' },
  ],
  B1T07: [
    { nombre: 'Reglamento (UE) 2016/679, General de Protección de Datos (RGPD)', id: 'DOUE-L-2016-80807' },
    { nombre: 'Ley Orgánica 3/2018, de Protección de Datos Personales y garantía de los derechos digitales', id: 'BOE-A-2018-16673' },
    { nombre: 'Reglamento (UE) 2024/1689, de inteligencia artificial', id: 'DOUE-L-2024-81079' },
    { nombre: 'Reglamento (UE) 2026/1744 (Ómnibus digital sobre IA, que modifica el de inteligencia artificial)', id: 'DOUE-L-2026-81147' },
  ],
  B1T08: [
    {
      nombre: 'Ley 39/2015, del Procedimiento Administrativo Común de las Administraciones Públicas',
      id: L39,
      leer: 'Arts. 9-31 (identificación y firma, relación electrónica, registros, plazos) y 40-46 (notificaciones).',
    },
    { nombre: 'Ley 40/2015, de Régimen Jurídico del Sector Público', id: 'BOE-A-2015-10566' },
    { nombre: 'Real Decreto 203/2021, Reglamento de actuación y funcionamiento del sector público por medios electrónicos', id: RD203 },
    { nombre: 'Real Decreto 311/2022, Esquema Nacional de Seguridad', id: 'BOE-A-2022-7191' },
    { nombre: 'Real Decreto 4/2010, Esquema Nacional de Interoperabilidad', id: 'BOE-A-2010-1331' },
  ],
  B1T09: [
    { nombre: 'Real Decreto 203/2021, Reglamento de actuación y funcionamiento del sector público por medios electrónicos', id: RD203 },
    { nombre: 'Ley 39/2015, del Procedimiento Administrativo Común de las Administraciones Públicas', id: L39 },
  ],
};
