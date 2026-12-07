// Ruta «Legislación y Administración». Empieza con una lección de lectura por
// tema para quien nunca ha estudiado Derecho (_bloque1.js y _bloque1b.js, en
// el orden del programa) y sigue con dos herramientas:
//   - «flashcards»: repaso espaciado de las tarjetas de data/legislacion
//     (plazos, mayorías, cifras, normas) con cajas de Leitner.
//   - «test»: tests por bloque de temas que mezclan preguntas reales del
//     banco, las de las fichas del temario y otras generadas a partir de
//     las tarjetas (engine/repaso/pool.js). Se supera con un 80 %.

import { bloque1 } from './_bloque1.js';
import { empleo, igualdad, firma, datos, sedes, esquemas } from './_bloque1b.js';

const [constitucion, instituciones, procedimiento] = bloque1;

export const legislacion = [
  constitucion,
  instituciones,
  empleo,
  igualdad,
  firma,
  datos,
  procedimiento,
  esquemas,
  sedes,
  {
    id: 'lg-repaso',
    type: 'flashcards',
    title: 'Repaso espaciado: plazos, mayorías y artículos',
    summary: 'Tarjetas que vuelven justo cuando estás a punto de olvidarlas.',
    body: `La legislación del Bloque I tiene mucho dato puro: plazos, mayorías, números de ley, artículos. No se razona: se **memoriza**. Y para memorizar, lo que mejor funciona es la **repetición espaciada**.

## Cómo funciona
Cada tarjeta está en una **caja**. Mira la pregunta, intenta responder de memoria y después descubre la respuesta:
- Si la sabías, sube de caja y tardará más en volver: **1, 3, 7, 15 y 30 días**.
- Si no, vuelve a la primera caja y te la vuelve a preguntar hoy mismo.

Así dedicas el tiempo a lo que se te olvida, no a lo que ya sabes. Cada día te salen las tarjetas que tocan y unas cuantas nuevas. Con **5 minutos diarios** basta. Sé honesto al responder: si dudaste, cuenta como fallo.

La lección se completa cuando has visto todas las tarjetas al menos una vez.`,
    temas: ['B1T01', 'B1T02', 'B1T03', 'B1T04', 'B1T05', 'B1T06', 'B1T07', 'B1T08', 'B1T09'],
  },
  {
    id: 'lg-test-constitucion',
    type: 'test',
    title: 'Test: Constitución, Cortes y Gobierno',
    summary: 'Temas 1 a 3: derechos, Corona, Cortes, Tribunal Constitucional y Gobierno.',
    body: `Este test repasa los **temas 1 a 3 del Bloque I**: la Constitución de 1978 (derechos y deberes fundamentales, sus garantías y su suspensión, y la Corona), las Cortes Generales (qué le corresponde al Congreso y qué al Senado), el Tribunal Constitucional, el Defensor del Pueblo y el Gobierno (cómo se forma, cómo cesa y cómo se relaciona con las Cortes).

Cada ronda saca **diez preguntas al azar** de tres fuentes: preguntas **reales de examen** de esos temas, las preguntas de las **fichas del temario** y otras generadas a partir de los **datos que hay que memorizar** (plazos, mayorías, artículos). Todas se explican en las fichas de abajo: si no las has leído, empieza por ellas. Tras cada respuesta verás por qué es la correcta.

Se supera con **8 de 10**, y cada ronda es distinta, así que puedes repetirlo hasta que salga solo.`,
    temas: ['B1T01', 'B1T02', 'B1T03'],
  },
  {
    id: 'lg-test-empleo',
    type: 'test',
    title: 'Test: empleo público, transparencia e igualdad',
    summary: 'Temas 4 y 5: TREBEP, Ley 19/2013, Agenda 2030, igualdad, LGTBI y discapacidad.',
    body: `Este test repasa los **temas 4 y 5 del Bloque I**: el empleo público según el texto refundido del Estatuto Básico del Empleado Público (derechos y deberes, provisión de puestos, carrera, situaciones administrativas, incompatibilidades y régimen disciplinario), la transparencia y el buen gobierno (Ley 19/2013), la Agenda 2030, las políticas de igualdad y contra la violencia de género, la igualdad de las personas LGTBI, y la discapacidad y la dependencia.

Cada ronda saca **diez preguntas al azar**: reales de examen, de las **fichas del temario** y de los datos que hay que memorizar. Todo lo que se pregunta está explicado en las fichas de abajo; léelas antes de empezar. Tras cada respuesta verás la explicación.

Se supera con **8 de 10**.`,
    temas: ['B1T04', 'B1T05'],
  },
  {
    id: 'lg-test-digital',
    type: 'test',
    title: 'Test: firma electrónica y protección de datos',
    summary: 'Temas 6 y 7: eIDAS, certificados, DNIe, RGPD, LOPDGDD y Reglamento de IA.',
    body: `Este test repasa los **temas 6 y 7 del Bloque I**: la sociedad de la información, la identidad y la firma electrónica (el reglamento eIDAS, los certificados y los tipos de firma), el DNI electrónico, la Agenda Digital, la protección de datos personales (RGPD y LOPDGDD: principios, derechos y obligaciones), los derechos digitales y el Reglamento europeo de inteligencia artificial.

Cada ronda saca **diez preguntas al azar**: reales de examen, de las **fichas del temario** y de los datos que hay que memorizar. Todo está explicado en las fichas de abajo; léelas antes de empezar. Tras cada respuesta verás la explicación.

Se supera con **8 de 10**.`,
    temas: ['B1T06', 'B1T07'],
  },
  {
    id: 'lg-test-electronica',
    type: 'test',
    title: 'Test: procedimiento y administración electrónica',
    summary: 'Temas 8 y 9: Ley 39/2015, ENS, ENI, sedes, Cl@ve y servicios comunes.',
    body: `Este test repasa los **temas 8 y 9 del Bloque I**: el acceso electrónico de los ciudadanos a los servicios públicos, la gestión electrónica del procedimiento (registros, notificaciones, expediente y archivo), el Esquema Nacional de Seguridad y el de Interoperabilidad con sus guías, las sedes electrónicas, la identificación y la autenticación (Cl@ve, certificados) y las infraestructuras y servicios comunes de la Administración.

Cada ronda saca **diez preguntas al azar**: reales de examen, de las **fichas del temario** y de los datos que hay que memorizar. Todo está explicado en las fichas de abajo; léelas antes de empezar. Tras cada respuesta verás la explicación.

Se supera con **8 de 10**.`,
    temas: ['B1T08', 'B1T09'],
  },
];
