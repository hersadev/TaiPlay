// Rutas de aprendizaje. Cada ruta agrupa lecciones en orden; las que aún no
// tienen lecciones muestran «próximamente» y enlazan a sus preguntas de
// examen en el banco (topics, ver data/topics.js). temas son las fichas del
// temario oficial relacionadas (data/temario).
//
// Las lecciones completas (textos, objetivos, simuladores) pesan más de 1 MB
// y se descargan por ruta al abrir una lección (cargarRuta). Para pintar
// listas, enlaces y recuentos basta el catálogo (catalogo.js): id, título,
// resumen y tipo de cada lección, generado por scripts/resumen.js.

import { CATALOGO } from './catalogo.js';

// Las lecciones completas de cada ruta, cada una en su propio trozo.
const CARGAR = {
  fundamentos: () => import('./fundamentos.js').then((m) => m.fundamentos),
  linux: () => import('./linux.js').then((m) => m.linux),
  windows: () => import('./windows.js').then((m) => m.windows),
  docker: () => import('./docker.js').then((m) => m.docker),
  redes: () => import('./redes.js').then((m) => m.redes),
  bbdd: () => import('./bbdd.js').then((m) => m.bbdd),
  programacion: () => import('./programacion.js').then((m) => m.programacion),
  jakarta: () => import('./jakarta.js').then((m) => m.jakarta),
  web: () => import('./web.js').then((m) => m.web),
  servicios: () => import('./servicios.js').then((m) => m.servicios),
  ia: () => import('./ia.js').then((m) => m.ia),
  git: () => import('./git.js').then((m) => m.git),
  seguridad: () => import('./seguridad.js').then((m) => m.seguridad),
  legislacion: () => import('./legislacion.js').then((m) => m.legislacion),
};

const RUTAS = [
  {
    id: 'fundamentos',
    title: 'Empieza desde cero',
    icon: '◎',
    description: 'Lo imprescindible si nunca has estudiado informática: hardware, binario, sistemas operativos, redes y lógica de programación.',
    topics: ['hardware'],
    temas: ['B2T01', 'B2T02', 'B2T03', 'B2T04', 'B4T07'],
  },
  {
    id: 'linux',
    title: 'Linux y la terminal',
    icon: '›_',
    description: 'De tu primera orden a administrar un servidor como en el supuesto práctico: ficheros, permisos, logs, servicios, procesos, red y cortafuegos, discos y LVM, paquetes y cron.',
    topics: ['so'],
    temas: ['B2T04', 'B4T01'],
  },
  {
    id: 'windows',
    title: 'Windows y PowerShell',
    icon: '⊞',
    description: 'Un PowerShell simulado con los cmdlets del supuesto: Copy-Item -Recurse, netsh advfirewall, Install-WindowsFeature, promocionar un controlador de dominio, repadmin, dcdiag, sfc y DISM.',
    topics: ['so'],
    temas: ['B2T04', 'B4T01', 'B4T04', 'B4T09'],
  },
  {
    id: 'docker',
    title: 'Docker y contenedores',
    icon: '▣',
    description: 'Imágenes, contenedores y su ciclo de vida completo, tus propias imágenes con un Dockerfile, varios servicios con Docker Compose y una introducción a Kubernetes.',
    topics: ['virtualizacion'],
    temas: ['B4T02', 'B4T03'],
  },
  {
    id: 'redes',
    title: 'Redes y comunicaciones',
    icon: '⇄',
    description: 'Subnetting con ejercicios generados al azar, OSI/TCP-IP, protocolos y puertos, VLAN y un switch Cisco IOS simulado: VLAN, troncales, ip helper-address y port-security.',
    topics: ['redes'],
    temas: ['B4T04', 'B4T06', 'B4T07', 'B4T08', 'B4T10'],
  },
  {
    id: 'bbdd',
    title: 'Bases de datos y SQL',
    icon: '▤',
    description: 'SQL de verdad en el navegador sobre las tablas de los supuestos del examen: consultas, JOIN, GROUP BY, subconsultas, restricciones y disparadores.',
    topics: ['bbdd'],
    temas: ['B2T05', 'B3T01', 'B3T03', 'B4T02'],
  },
  {
    id: 'programacion',
    title: 'Programación',
    icon: '{}',
    description: 'Leer código como en el examen: predice qué imprime JavaScript y compruébalo ejecutándolo, encuentra los errores en Java y C#, y el diseño orientado a objetos: diagramas y relaciones de UML, patrones GoF y principios SOLID.',
    topics: ['programacion', 'datos', 'desarrollo-web', 'ing-software'],
    temas: ['B2T03', 'B3T02', 'B3T04', 'B3T05', 'B3T06', 'B3T07', 'B3T09'],
  },
  {
    id: 'jakarta',
    title: 'Jakarta EE y .NET',
    icon: '☕',
    description: 'Las dos plataformas del desarrollo empresarial comparadas pieza a pieza, Maven y Spring Boot en la terminal (pruebas, versión en el pom.xml, .jar y curl), la CLI de .NET con paquetes NuGet y Entity Framework Core, y código de JPA, Spring, LINQ y ASP.NET Core como el de los supuestos.',
    topics: ['programacion'],
    temas: ['B3T05'],
  },
  {
    id: 'web',
    title: 'Desarrollo web: HTML, CSS y XML',
    icon: '</>',
    description: 'HTML5 semántico, tablas y formularios con vista previa al momento, retos de selectores CSS, especificidad y cascada, Flexbox y media queries, y XML: bien formado, válido con un DTD, XSD y consultas XPath.',
    topics: ['desarrollo-web'],
    temas: ['B3T07'],
  },
  {
    id: 'servicios',
    title: 'Servicios web, HTTP y TLS',
    icon: '⇌',
    description: 'Arquitecturas cliente/servidor y SOA, y con curl contra servicios simulados: HTTP y sus códigos, una API REST con JSON y tokens, cabeceras (caché, cookies, CORS), SOAP y WSDL, HTTPS y certificados con openssl, y el DNS con dig.',
    topics: ['desarrollo-web', 'redes'],
    temas: ['B3T06', 'B4T08'],
  },
  {
    id: 'ia',
    title: 'IA y análisis de datos',
    icon: '◇',
    description: 'Qué es la IA y cómo aprende una máquina, los tipos de aprendizaje, las herramientas que caen en el examen (TensorFlow, Keras, Machine Learning Services), la IA generativa y su uso responsable, y la inteligencia de negocio con OLAP en SQL de verdad sobre un almacén en estrella.',
    topics: ['ia'],
    temas: ['B2T06'],
  },
  {
    id: 'git',
    title: 'Git y control de versiones',
    icon: '⎇',
    description: 'Un Git simulado en la terminal: commits, ramas, fusiones con conflictos, rebase y cherry-pick, deshacer con reset y revert, el trabajo en equipo con clone, fetch, pull y push, y qué hay dentro de .git.',
    topics: ['ing-software'],
    temas: ['B3T09'],
  },
  {
    id: 'seguridad',
    title: 'Seguridad',
    icon: '⛨',
    description: 'Dimensiones del ENS y tipos de ataque, permisos, hashes y cortafuegos en la terminal, y las herramientas del CCN-CERT.',
    topics: ['seguridad'],
    temas: ['B4T05', 'B4T09', 'B1T08'],
  },
  {
    id: 'legislacion',
    title: 'Legislación y Administración',
    icon: '§',
    description: 'Desde cero, una lección por tema: la Constitución y las instituciones, el empleo público, la igualdad, la firma electrónica, la protección de datos y la IA, el procedimiento administrativo y los trámites por internet. Después, tests por bloque de temas y repaso espaciado de lo que hay que memorizar.',
    topics: ['constitucion', 'legislacion', 'admin-electronica', 'proteccion-datos', 'accesibilidad'],
    temas: ['B1T01', 'B1T02', 'B1T03', 'B1T04', 'B1T05', 'B1T06', 'B1T07', 'B1T08', 'B1T09', 'B3T08'],
  },
];

// Las rutas con las lecciones del catálogo (sin contenido).
export const TRACKS = RUTAS.map((r) => ({ ...r, lessons: (CATALOGO[r.id] ?? []).map((l) => ({ ...l, trackId: r.id })) }));

export const ALL_LESSONS = TRACKS.flatMap((t) => t.lessons);

export const findLesson = (id) => ALL_LESSONS.find((l) => l.id === id) ?? null;
export const findTrack = (id) => TRACKS.find((t) => t.id === id) ?? null;

// Lecciones completas de una ruta. Cada ruta se descarga una sola vez; si
// falla (sin conexión), la siguiente llamada lo vuelve a intentar.
const pedidas = new Map();
const cargadas = new Map();

export function cargarRuta(id) {
  if (!CARGAR[id]) return Promise.reject(new Error(`No existe la ruta ${id}`));
  if (!pedidas.has(id)) {
    const p = CARGAR[id]().then((lessons) => {
      const completas = lessons.map((l) => ({ ...l, trackId: id }));
      cargadas.set(id, completas);
      return completas;
    });
    p.catch(() => pedidas.delete(id));
    pedidas.set(id, p);
  }
  return pedidas.get(id);
}

// Lo ya descargado, sin esperar: para no pintar «Cargando…» al pasar de una
// lección a la siguiente de la misma ruta.
export const rutaCargada = (id) => cargadas.get(id) ?? null;

// Todas las lecciones completas, en el orden de las rutas (el buscador).
let todas = null;
export const cargarTodas = () =>
  Promise.all(RUTAS.map((r) => cargarRuta(r.id))).then((porRuta) => {
    todas ??= porRuta.flat();
    return todas;
  });
export const todasCargadas = () => todas;
