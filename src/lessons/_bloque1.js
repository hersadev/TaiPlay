// Lecciones de lectura del bloque I para quien nunca ha estudiado Derecho:
// lo que las fichas dan por sabido (qué es una ley orgánica, cómo se lee una
// cita, qué es un procedimiento o un interesado) y el mapa de la Constitución
// y de la Ley 39/2015. Cada dato está contrastado con el texto consolidado
// del BOE (CE: BOE-A-1978-31229; Ley 39/2015: BOE-A-2015-10565) o sale de
// las fichas del temario, ya revisadas. Van al principio de la ruta de
// Legislación (legislacion.js).

export const bloque1 = [
  {
    id: 'lg-constitucion',
    type: 'concept',
    title: 'La Constitución desde cero: el mapa, las normas y los derechos',
    summary: 'Cómo está organizada, cómo leer «art. 53.2», qué norma manda más y cómo se protegen los derechos.',
    body: `El bloque I son unas 21 de las 80 preguntas del cuestionario, y casi todas se resuelven sabiendo **dónde está cada cosa** en unas pocas normas. Esta lección te da el mapa del que cuelga todo lo demás: qué es la Constitución, cómo se ordenan las normas y cómo protege los derechos. Las fichas de los temas 1 a 3 entran después en el detalle.

## Qué es una Constitución
Una **Constitución** es la norma que organiza un país: dice quién tiene el poder, cómo se elige y se controla a quien lo ejerce, y qué derechos tienen las personas frente a él. La española es de **1978**: se aprobó en referéndum el 6 de diciembre y entró en vigor el 29 de diciembre, al publicarse en el BOE.

Es la **norma suprema**: todas las demás tienen que respetarla, y una ley que la contradiga puede ser anulada por el Tribunal Constitucional. Su **art. 1** describe el modelo en tres frases que conviene saber casi de memoria:
- España es un **Estado social y democrático de Derecho** (art. 1.1).
- **La soberanía nacional reside en el pueblo español, del que emanan los poderes del Estado** (art. 1.2). La soberanía es el poder último de decidir. No la tiene el Rey ni el Gobierno, sino el pueblo, que la ejerce votando.
- **La forma política del Estado español es la Monarquía parlamentaria** (art. 1.3). Hay un Rey como Jefe del Estado, pero el poder político lo ejercen el Parlamento y el Gobierno que nace de él.

## Cómo leer una cita: «art. 53.2»
Las preguntas citan artículos todo el rato, así que conviene entender cómo se numeran. La Constitución tiene **169 artículos**, numerados de corrido del 1 al 169. Muchos se dividen en **apartados**: «art. 53.2» es el apartado 2 del artículo 53. Y algunos apartados se dividen en **letras**: «art. 20.1.d» es la letra d) del apartado 1 del artículo 20.

Los artículos se agrupan en **títulos**, y algunos títulos en **capítulos** y **secciones**. Antes del primer artículo hay un **preámbulo**, una declaración de intenciones sin artículos. Detrás del último van las **disposiciones**: 4 adicionales, 9 transitorias, 1 derogatoria y 1 final.

## El mapa: once títulos
Saber qué hay en cada título resuelve muchas preguntas por sí solo, como «¿qué título regula la organización territorial del Estado?».
- **Título Preliminar** (arts. 1-9): los principios básicos del Estado.
- **Título I. De los derechos y deberes fundamentales** (arts. 10-55).
- **Título II. De la Corona** (arts. 56-65).
- **Título III. De las Cortes Generales** (arts. 66-96): el Parlamento y cómo se hacen las leyes.
- **Título IV. Del Gobierno y de la Administración** (arts. 97-107).
- **Título V. De las relaciones entre el Gobierno y las Cortes Generales** (arts. 108-116): la moción de censura y la cuestión de confianza.
- **Título VI. Del Poder Judicial** (arts. 117-127).
- **Título VII. Economía y Hacienda** (arts. 128-136).
- **Título VIII. De la Organización Territorial del Estado** (arts. 137-158): municipios, provincias y Comunidades Autónomas.
- **Título IX. Del Tribunal Constitucional** (arts. 159-165).
- **Título X. De la reforma constitucional** (arts. 166-169).

## El art. 9: las reglas del Estado de Derecho
El art. 9 está en el Título Preliminar y cae a menudo. Empieza diciendo que **los ciudadanos y los poderes públicos están sujetos a la Constitución y al resto del ordenamiento jurídico**: nadie está por encima de la ley, tampoco el Gobierno. Y en su apartado 3 enumera los principios que lo garantizan. Hay que reconocerlos en una lista:
- **Legalidad**: los poderes públicos actúan conforme a la ley.
- **Jerarquía normativa**: unas normas mandan más que otras (lo ves en el apartado siguiente).
- **Publicidad de las normas**: las normas se publican para que todos puedan conocerlas. Para eso existe el BOE.
- **Irretroactividad de las disposiciones sancionadoras no favorables o restrictivas de derechos individuales**: no se te puede castigar, ni recortar tus derechos, con una norma aprobada después de lo que hiciste.
- **Seguridad jurídica**: saber a qué atenerse.
- **Responsabilidad** de los poderes públicos: responden de lo que hacen.
- **Interdicción de la arbitrariedad de los poderes públicos**. «Interdicción» significa prohibición: los poderes públicos no pueden decidir por capricho, sin razones.

## Qué norma manda más: la jerarquía normativa
Las normas no valen todas lo mismo. Una de rango inferior no puede contradecir a una superior. De más a menos:
- La **Constitución**.
- Las **leyes**, que aprueban las Cortes. Pueden ser de dos tipos:
  - **Orgánicas** (art. 81): son las que desarrollan los **derechos fundamentales y las libertades públicas**, las que aprueban los **Estatutos de Autonomía** y el **régimen electoral general**, y las demás que prevé la Constitución. Para aprobarlas, modificarlas o derogarlas hace falta la **mayoría absoluta del Congreso en una votación final sobre el conjunto del proyecto**. En el temario verás varias, como la LO 3/2018 de protección de datos.
  - **Ordinarias**: todas las demás, como la Ley 39/2015 del procedimiento administrativo o la Ley 19/2013 de transparencia.
- Las **normas con rango de ley que dicta el Gobierno**, con la misma fuerza que una ley:
  - El **decreto-ley** (art. 86), para casos de **extraordinaria y urgente necesidad**. El Congreso debe votarlo en los **30 días siguientes** a su promulgación para convalidarlo o derogarlo. No puede afectar a las instituciones básicas del Estado, a los derechos, deberes y libertades del Título I, al régimen de las Comunidades Autónomas ni al Derecho electoral general.
  - El **decreto legislativo** (art. 82): las Cortes **delegan** en el Gobierno la redacción de una norma. Si se trata de formar un **texto articulado**, la delegación se hace con una **ley de bases**. Si se trata de **refundir varios textos legales en uno solo**, basta una **ley ordinaria**. El Estatuto Básico del Empleado Público (Real Decreto Legislativo 5/2015) es un texto refundido.
- Los **reglamentos**, que dicta el Gobierno para desarrollar y aplicar las leyes: los **reales decretos** (como el RD 311/2022 del Esquema Nacional de Seguridad) y las órdenes ministeriales. Un reglamento nunca puede ir contra una ley.

Por último, los **reglamentos de la Unión Europea**, como el de protección de datos (RGPD) o el de inteligencia artificial, se aplican directamente en todos los países de la Unión, sin necesidad de una ley española que los repita.

El nombre de cada norma también se lee siempre igual: «Ley 39/2015, de 1 de octubre» es la ley número 39 del año 2015, firmada el 1 de octubre.

## Los derechos y cómo se protegen (Título I)
El Título I empieza con el art. 10 y se divide en cinco capítulos. La clave está en saber en cuál está cada derecho, porque de eso depende cómo se protege:
- **Capítulo primero. De los españoles y los extranjeros** (arts. 11-13): la nacionalidad, la mayoría de edad y los derechos de los extranjeros.
- **Capítulo segundo. Derechos y libertades** (arts. 14-38). Empieza con el **art. 14**, la igualdad ante la ley, y tiene dos secciones:
  - **Sección 1.ª. De los derechos fundamentales y de las libertades públicas** (arts. 15-29): la vida, la libertad, la intimidad, la libertad de expresión, la reunión, la asociación, la educación, la huelga… Son los más protegidos y se desarrollan por **ley orgánica**.
  - **Sección 2.ª. De los derechos y deberes de los ciudadanos** (arts. 30-38): la defensa de España y la objeción de conciencia, los tributos, el matrimonio, la **propiedad privada (art. 33)**, el trabajo o la libertad de empresa. Que la propiedad privada **no** sea un derecho fundamental es una pregunta típica. Aquí está también el **art. 30.4**: mediante ley podrán regularse los deberes de los ciudadanos en los casos de **grave riesgo, catástrofe o calamidad pública**.
- **Capítulo tercero. De los principios rectores de la política social y económica** (arts. 39-52): la protección de la familia, la salud, la vivienda o el medio ambiente. No son derechos que se puedan reclamar directamente ante un juez: orientan las leyes y la actuación de los poderes públicos.
- **Capítulo cuarto. De las garantías de las libertades y derechos fundamentales** (arts. 53-54): cómo se protegen. El **art. 54** añade que **una ley orgánica regulará el Defensor del Pueblo**, como alto comisionado de las Cortes Generales para defender estos derechos.
- **Capítulo quinto. De la suspensión de los derechos y libertades** (art. 55).

La protección más fuerte es la del **art. 53.2**: para los derechos del art. 14 y de la Sección 1.ª, cualquier ciudadano puede pedir amparo a los tribunales ordinarios por un procedimiento **preferente y sumario** (pasa por delante de otros asuntos y es más rápido) y, si no le dan la razón, presentar un **recurso de amparo** ante el Tribunal Constitucional. El amparo también protege la **objeción de conciencia del art. 30**.

## Cuándo se pueden suspender
En situaciones muy graves, algunos derechos pueden dejar de aplicarse durante un tiempo. El **art. 55.1** dice cuáles se pueden suspender cuando se declara el **estado de excepción o el de sitio**:
- El **art. 17**: la libertad personal y las garantías de la detención.
- El **art. 18.2 y 18.3**: la inviolabilidad del domicilio y el secreto de las comunicaciones.
- El **art. 19**: elegir residencia y circular por el territorio.
- El **art. 20.1 a) y d) y 20.5**: la libertad de expresión, el derecho a **comunicar o recibir libremente información veraz** y la prohibición de secuestrar publicaciones sin resolución judicial.
- El **art. 21**: el derecho de reunión.
- El **art. 28.2**: el derecho de huelga.
- El **art. 37.2**: las medidas de conflicto colectivo de trabajadores y empresarios.

Hay una excepción: en el estado de **excepción** no se puede suspender el **art. 17.3**, los derechos de la persona detenida (a ser informada, a no declarar, a tener abogado). En el estado de **alarma** no se suspende ningún derecho: solo se pueden limitar.

## Cómo se reforma la Constitución
La Constitución se ha reformado **cuatro veces**, siempre por el procedimiento **ordinario del art. 167**. Hay otro, el **agravado del art. 168**, mucho más difícil (exige disolver las Cortes y un referéndum obligatorio), que se aplica a una revisión total o a una parcial que afecte al **Título Preliminar**, a la **Sección 1.ª del Capítulo segundo del Título I** o al **Título II**. Nunca se ha usado. La ficha del tema 1 cuenta las cuatro reformas.`,
    quiz: [
      {
        q: '«Art. 20.1.d» se refiere a…',
        options: ['el artículo 20, título 1, capítulo d', 'la letra d) del apartado 1 del artículo 20', 'la disposición adicional 20', 'el artículo 201'],
        answer: 1,
        why: 'Los artículos se dividen en apartados numerados, y los apartados en letras.',
      },
      {
        q: '¿Qué título de la Constitución regula la organización territorial del Estado?',
        options: ['El Título II', 'El Título IV', 'El Título VIII', 'El Título X'],
        answer: 2,
        why: 'El Título VIII (arts. 137-158) trata de los municipios, las provincias y las Comunidades Autónomas.',
      },
      {
        q: 'Para aprobar una ley orgánica hace falta…',
        options: [
          'mayoría simple en las dos Cámaras',
          'mayoría absoluta del Congreso en una votación final sobre el conjunto del proyecto',
          'tres quintos de cada Cámara',
          'un referéndum',
        ],
        answer: 1,
        why: 'Art. 81.2 de la Constitución.',
      },
      {
        q: '¿Cuál de estos derechos NO es un derecho fundamental de la Sección 1.ª?',
        options: ['La libertad de expresión', 'El derecho de reunión', 'La propiedad privada', 'El derecho a la educación'],
        answer: 2,
        why: 'La propiedad privada es el art. 33, en la Sección 2.ª: no tiene recurso de amparo ni se desarrolla por ley orgánica.',
      },
      {
        q: 'En el estado de alarma…',
        options: [
          'se pueden suspender los derechos del art. 55.1',
          'no se suspende ningún derecho: solo se limitan',
          'se suspende el art. 17.3',
          'se suspende el derecho de huelga',
        ],
        answer: 1,
        why: 'La suspensión del art. 55.1 solo cabe en los estados de excepción y de sitio.',
      },
      {
        q: '«Interdicción de la arbitrariedad de los poderes públicos» (art. 9.3) significa que…',
        options: [
          'los poderes públicos pueden decidir libremente',
          'está prohibido que los poderes públicos decidan por capricho, sin razones',
          'los poderes públicos no responden de sus actos',
          'las normas no se publican',
        ],
        answer: 1,
        why: '«Interdicción» es prohibición.',
      },
    ],
    exam: ['tai2019-P8', 'tai2025A-P2', 'tai2019-P1', 'tai2024A-P1', 'tai2024A-P2', 'tai2022-P2', 'tai2025X-P2', 'tai2025X-P1', 'tai2019-P10'],
    temas: ['B1T01'],
  },
  {
    id: 'lg-instituciones',
    type: 'concept',
    title: 'Quién es quién: el Rey, las Cortes, el Gobierno y el Tribunal Constitucional',
    summary: 'Los poderes del Estado, cómo se hace una ley y cómo se controla al Gobierno.',
    body: `Los temas 1 a 3 del bloque I preguntan sobre todo por las **instituciones**: quién hace cada cosa y con qué mayoría. Antes de memorizar cifras conviene tener clara la idea de fondo, la **separación de poderes**: el poder se reparte para que nadie lo acumule todo.
- El **poder legislativo**, hacer las leyes, es de las **Cortes Generales** (el Parlamento).
- El **poder ejecutivo**, gobernar y aplicar las leyes, es del **Gobierno**, que dirige la Administración.
- El **poder judicial** es de los jueces. Según el art. 117.1, **la justicia emana del pueblo y se administra en nombre del Rey por Jueces y Magistrados** integrantes del poder judicial.

Por encima de los tres está la Constitución, y la vigila el **Tribunal Constitucional**. El **Rey** es el Jefe del Estado, pero no tiene ninguno de los tres poderes.

## El Rey reina, pero no gobierna
El Rey es el **Jefe del Estado** y su persona es **inviolable**: no responde de sus actos. Por eso sus actos tienen que ir **refrendados**, es decir, firmados también por quien sí responde. Según el art. 64.1, los refrenda **el Presidente del Gobierno y, en su caso, los Ministros competentes**. La excepción: la propuesta y el nombramiento del Presidente del Gobierno y la disolución de las Cortes del art. 99 los refrenda el **Presidente del Congreso**.

Casi todo lo que hace el Rey son **actos debidos**: lo firma él, pero la decisión la han tomado otros. Entre sus funciones (art. 62) están sancionar y promulgar las leyes, convocar y disolver las Cortes, nombrar al Presidente del Gobierno y, a propuesta de este, a los ministros, y **expedir los decretos acordados en el Consejo de Ministros**.

Una trampa típica es el **referéndum**. Lo convoca el Rey, **mediante propuesta del Presidente del Gobierno, previamente autorizada por el Congreso de los Diputados** (art. 92.2). Lo autoriza el **Congreso**, no «las Cortes Generales».

La **sucesión** en el trono (art. 57) sigue cuatro reglas por este orden: la línea anterior antes que las posteriores; dentro de la misma línea, **el grado más próximo al más remoto** (el hijo antes que el nieto); en el mismo grado, el varón a la mujer; y en el mismo sexo, la persona de más edad.

## Las Cortes Generales: el Parlamento
Según el art. 66, las Cortes **representan al pueblo español**, están formadas por el **Congreso de los Diputados y el Senado**, y tienen tres funciones: **ejercen la potestad legislativa** del Estado, **aprueban los Presupuestos** y **controlan la acción del Gobierno**.
- El **Congreso** tiene **entre 300 y 400 diputados** (la ley fija 350), elegidos cada 4 años. La **circunscripción** electoral, el territorio en el que se reparten los escaños, es la **provincia**.
- El **Senado** es la cámara de **representación territorial**: cada provincia elige 4 senadores, y las Comunidades Autónomas designan otros.

Los diputados y senadores **no están ligados por mandato imperativo** (art. 67.2). Quiere decir que nadie puede obligarles jurídicamente a votar de una manera, ni su partido ni sus votantes: el escaño es suyo. En las causas penales contra ellos es competente la **Sala de lo Penal del Tribunal Supremo**.

Más datos que caen: las Cámaras reciben **peticiones individuales y colectivas, siempre por escrito**, y está prohibido presentarlas directamente mediante manifestaciones. Y cuando las Cámaras no se reúnen (entre periodos de sesiones, o disueltas tras convocar elecciones) funciona en cada una una **Diputación Permanente** de al menos **21 miembros**, que sigue en funciones **hasta que se constituyen las nuevas Cortes**.

## Cómo se hace una ley
1. **Iniciativa** (art. 87): pueden proponer una ley el **Gobierno**, el **Congreso** y el **Senado**. Las Asambleas de las Comunidades Autónomas pueden pedírselo al Gobierno o presentar una proposición ante el Congreso. Y los ciudadanos, con la **iniciativa popular**, que exige **no menos de 500.000 firmas** y no se admite en materias de ley orgánica, tributarias o internacionales ni en la prerrogativa de gracia. Lo que presenta el Gobierno se llama **proyecto de ley**, y se aprueba antes en el Consejo de Ministros (art. 88).
2. **Congreso**: debate el texto, lo enmienda y lo aprueba.
3. **Senado** (art. 90): tiene **dos meses** para aprobarlo tal cual, introducir **enmiendas** u oponer su **veto**, que necesita mayoría absoluta. En los proyectos declarados **urgentes**, el plazo baja a **20 días naturales**.
4. **Vuelta al Congreso**: si el Senado lo ha vetado, el Congreso puede ratificar el texto por **mayoría absoluta**, o por **mayoría simple** pasados dos meses. Por eso el Congreso tiene siempre la última palabra.
5. **Sanción y publicación** (art. 91): el Rey **sanciona la ley en quince días**, la promulga y ordena su inmediata publicación en el BOE.

## El Gobierno
Según el art. 98.1, el Gobierno **se compone del Presidente, de los Vicepresidentes, en su caso, de los Ministros y de los demás miembros que establezca la ley**. Lo regula, además de la Constitución, la **Ley 50/1997, del Gobierno**. Cuando se reúne como órgano colegiado se llama **Consejo de Ministros**, y su secretario es el **Ministro de la Presidencia**.

**Cómo llega**: los ciudadanos votan al Congreso, y es el Congreso quien elige al Presidente en la **investidura** (art. 99). En la primera votación el candidato necesita **mayoría absoluta**; si no la logra, 48 horas después basta la mayoría simple.

**Cómo se le controla y cómo cae**. El Gobierno responde políticamente ante el Congreso:
- La **moción de censura** (art. 113) la proponen **al menos la décima parte de los diputados**, con un candidato alternativo, y se aprueba por **mayoría absoluta**. Si sale, el candidato queda investido.
- La **cuestión de confianza** (art. 112) la plantea el propio Presidente; la gana con mayoría simple.

El Gobierno **cesa** tras las elecciones generales, cuando pierde la confianza del Congreso y por **dimisión o fallecimiento de su Presidente**. Mientras llega el nuevo sigue **en funciones**, y entonces **limita su gestión al despacho ordinario de los asuntos públicos**.

**La Administración** depende del Gobierno. El art. 103.1 dice que **sirve con objetividad los intereses generales** y actúa según los principios de **eficacia, jerarquía, descentralización, desconcentración y coordinación**, con sometimiento pleno a la ley y al Derecho.

## El Tribunal Constitucional
Es el **intérprete supremo de la Constitución**. Tiene **12 magistrados**, nombrados por el Rey: 4 a propuesta del Congreso y 4 del Senado (por mayoría de tres quintos), 2 del Gobierno y 2 del Consejo General del Poder Judicial. Se nombran por **9 años** y se renuevan **por terceras partes cada 3**.

Resuelve los recursos contra las leyes, los recursos de amparo y los conflictos entre el Estado y las Comunidades Autónomas. Un caso concreto que se ha preguntado: cuando el **Gobierno impugna** ante el Tribunal una disposición o resolución de una Comunidad Autónoma, la impugnación **suspende** automáticamente lo recurrido, y el Tribunal debe **ratificar o levantar** la suspensión en un plazo **no superior a cinco meses** (art. 161.2).

## El Defensor del Pueblo
Es el **alto comisionado de las Cortes Generales** para defender los derechos del Título I: investiga las quejas de los ciudadanos contra la Administración. Lo regula la **Ley Orgánica 3/1981**. Lo eligen las Cortes por 5 años, y puede serlo **cualquier español mayor de edad que se encuentre en el pleno disfrute de sus derechos civiles y políticos**.`,
    quiz: [
      {
        q: '¿Quién autoriza previamente la convocatoria de un referéndum consultivo?',
        options: ['Las Cortes Generales', 'El Senado', 'El Congreso de los Diputados', 'El Consejo de Ministros'],
        answer: 2,
        why: 'Art. 92.2: lo convoca el Rey, a propuesta del Presidente del Gobierno, previamente autorizada por el Congreso.',
      },
      {
        q: 'Si el Senado veta un proyecto de ley, el Congreso puede ratificar el texto…',
        options: [
          'solo por tres quintos',
          'por mayoría absoluta, o por mayoría simple pasados dos meses',
          'nunca: el veto es definitivo',
          'solo con un referéndum',
        ],
        answer: 1,
        why: 'Art. 90.2 de la Constitución.',
      },
      {
        q: '¿Qué significa que los parlamentarios no están ligados por mandato imperativo?',
        options: [
          'Que no pueden presentarse a la reelección',
          'Que nadie puede obligarles jurídicamente a votar de una manera',
          'Que deben votar lo que decida su partido',
          'Que no pueden ser detenidos',
        ],
        answer: 1,
        why: 'Art. 67.2: el escaño es del parlamentario, no de su partido ni de sus votantes.',
      },
      {
        q: 'La moción de censura deben proponerla al menos…',
        options: ['50 diputados', 'la décima parte de los diputados', 'la mayoría absoluta del Congreso', 'el Senado'],
        answer: 1,
        why: 'Art. 113.2: una décima parte de los diputados (35 de 350), con un candidato alternativo.',
      },
      {
        q: 'Los magistrados del Tribunal Constitucional se nombran por…',
        options: ['5 años', '9 años, y se renuevan por terceras partes cada 3', '12 años', 'tiempo indefinido'],
        answer: 1,
        why: 'Art. 159.3 de la Constitución.',
      },
    ],
    exam: [
      'tai2022-P1',
      'tai2019-P2',
      'tai2024A-P3',
      'tai2025A-P1',
      'tai2025A-P4',
      'tai2025X-P3',
      'tai2019-P4',
      'tai2022-P3',
      'tai2025X-P4',
      'tai2024A-P5',
      'tai2024A-P6',
      'tai2022-P5',
      'tai2025A-P3',
      'tai2024A-P8',
      'tai2022-P4',
      'tai2025X-P7',
      'tai2025A-P6',
      'tai2019-P5',
      'tai2024A-P9',
      'tai2025X-P6',
      'tai2025A-P5',
      'tai2019-P9',
      'tai2019-P3',
      'tai2024A-P7',
      'tai2025X-P5',
      'tai2022-P19',
      'tai2024A-P4',
    ],
    temas: ['B1T01', 'B1T02', 'B1T03'],
  },
  {
    id: 'lg-procedimiento',
    type: 'concept',
    title: 'El procedimiento administrativo y la Ley 39/2015',
    summary: 'Qué es un procedimiento, quién es interesado, plazos, silencio, registros, notificaciones y recursos.',
    body: `El tema 8 del bloque I pregunta por la **gestión electrónica de los procedimientos administrativos**: registros, notificaciones y uso de medios electrónicos. Todo eso está en la **Ley 39/2015**, que es además una de las normas que más se usan en el día a día de la Administración. Para entenderla hay que saber antes qué es un procedimiento.

## Qué es un procedimiento administrativo
La Administración toma constantemente decisiones que afectan a las personas: concede una beca, pone una multa, da una licencia. Cada una de esas decisiones es un **acto administrativo**, y el **procedimiento** es el camino de pasos que hay que seguir para dictarlo. Existe para que la decisión sea legal y para que la persona afectada pueda conocerla y defenderse.

Todo lo que se hace en un procedimiento queda en el **expediente administrativo**, que el art. 70.1 define como **el conjunto ordenado de documentos y actuaciones que sirven de antecedente y fundamento a la resolución administrativa**, así como las diligencias para ejecutarla.

## Dos leyes de 2015
El terreno se lo reparten dos leyes del mismo día:
- La **Ley 39/2015, del Procedimiento Administrativo Común**, regula la relación **hacia fuera**: entre la Administración y los ciudadanos.
- La **Ley 40/2015, de Régimen Jurídico del Sector Público**, regula la relación **hacia dentro**: cómo se organizan las Administraciones y cómo se relacionan entre sí.

Las dos se desarrollan, en lo electrónico, con el **Real Decreto 203/2021**. Uno de sus principios es el de **personalización y proactividad**: ofrecer servicios **precumplimentados**, con los datos que la Administración ya tiene, y **anticiparse** a lo que va a necesitar el usuario.

## Quién es interesado
El **interesado** es la persona que tiene algo en juego en el procedimiento y, por tanto, puede intervenir en él. Según el art. 4.1 lo son:
- Quienes lo **promuevan** como titulares de derechos o intereses legítimos, individuales o colectivos. Por ejemplo, quien pide la beca.
- Quienes, sin haberlo iniciado, tengan **derechos que puedan resultar afectados** por la decisión.
- Quienes tengan **intereses legítimos** que puedan resultar afectados por la resolución y **se personen** en el procedimiento antes de que haya resolución definitiva.

Se puede actuar mediante un **representante**. Para acreditar esa representación, la Administración General del Estado, las Comunidades Autónomas y las Entidades Locales disponen cada una de un **registro electrónico general de apoderamientos** (art. 6.1).

## Las fases del procedimiento
1. **Iniciación**: el procedimiento empieza **de oficio** o **a solicitud del interesado** (art. 54). De oficio significa que lo abre la propia Administración, por acuerdo del órgano competente: por **propia iniciativa**, por **orden superior**, a **petición razonada de otros órganos** o por **denuncia** (art. 58). Si una solicitud está incompleta, se pide al interesado que la **subsane en diez días**, con el aviso de que, si no lo hace, **se le tendrá por desistido** de su petición (art. 68.1).
2. **Ordenación e instrucción**: se impulsa el expediente y se reúne lo necesario para decidir, como pruebas e informes, y se oye a los interesados.
3. **Finalización**: según el art. 84, ponen fin al procedimiento la **resolución**, el **desistimiento**, la **renuncia** al derecho en que se funde la solicitud, la declaración de **caducidad** y la **imposibilidad material** de continuarlo por causas sobrevenidas.

## La obligación de resolver y el silencio
La Administración **está obligada a dictar resolución expresa y a notificarla** en todos los procedimientos (art. 21.1). El plazo máximo lo fija la norma de cada procedimiento, pero **no puede pasar de seis meses** salvo que lo diga una ley o el Derecho de la Unión Europea. Si la norma no fija plazo, es de **tres meses**.

¿Y si se pasa el plazo sin respuesta? Entonces opera el **silencio administrativo**: la ley da un sentido a esa falta de respuesta.
- En los procedimientos **iniciados a solicitud del interesado**, la regla general es el **silencio estimatorio** (art. 24.1): se entiende que te han dicho que sí. Hay excepciones con silencio **desestimatorio**, como el derecho de petición, la responsabilidad patrimonial de la Administración o las actividades que puedan dañar el medio ambiente.
- En los **iniciados de oficio** (art. 25.1), si de ellos podían derivarse derechos, los interesados que hayan comparecido pueden entender **desestimadas** sus pretensiones. Si la Administración estaba ejerciendo una potestad sancionadora o de intervención que podía perjudicarles, el procedimiento **caduca**.

## El ciudadano y los medios electrónicos
Todas las personas tienen derecho a comunicarse con la Administración a través de un **Punto de Acceso General electrónico** y a **ser asistidas en el uso de los medios electrónicos** (art. 13).

Las **personas físicas pueden elegir** en todo momento si se relacionan con la Administración por medios electrónicos o en papel (art. 14.1). Pero el art. 14.2 obliga a relacionarse electrónicamente a:
- Las **personas jurídicas** (empresas, asociaciones…).
- Las **entidades sin personalidad jurídica**.
- Quienes ejerzan una **actividad profesional con colegiación obligatoria**, en los trámites de esa actividad. La ley incluye aquí a los notarios y a los registradores.
- Quienes **representen** a un interesado obligado.
- Los **empleados públicos**, en los trámites que hagan por su condición de empleado público.

## Identificarse y firmar
No es lo mismo. **Identificarse** es acreditar quién eres. **Firmar** es además expresar tu voluntad y tu conformidad con lo que presentas. Como regla general basta con identificarse, y según el art. 11.2 la Administración solo puede exigir la **firma** para:
- formular **solicitudes**;
- presentar **declaraciones responsables o comunicaciones**;
- interponer **recursos**;
- **desistir** de acciones;
- **renunciar** a derechos.

Para cualquier otra cosa, como consultar el estado de un expediente, basta con identificarse.

## Registros y archivo
Cada Administración tiene un **Registro Electrónico General** (art. 16.1), donde se anota lo que entra y sale. Según el art. 16.4, los documentos se pueden presentar:
- en el **registro electrónico** de la Administración a la que se dirigen, o en el de cualquier otra Administración;
- en las **oficinas de Correos**;
- en las **representaciones diplomáticas u oficinas consulares** de España en el extranjero;
- en las **oficinas de asistencia en materia de registros**;
- en cualquier otro lugar que establezcan las disposiciones vigentes.

El registro electrónico funciona **todos los días del año, las 24 horas**. Lo que se presenta en un día inhábil se entiende presentado en la **primera hora del primer día hábil siguiente** (art. 31.2). Y cuando un procedimiento termina, sus documentos electrónicos van a un **archivo electrónico único** de cada Administración (art. 17.1).

## Cómo se cuentan los plazos
Es de lo que más cae, y se entiende mejor con ejemplos (art. 30):
- Un plazo **en días** se entiende en días **hábiles**, salvo que la norma diga otra cosa. Se excluyen del cómputo los **sábados, los domingos y los festivos**.
- Se cuenta **desde el día siguiente** a la notificación o publicación. Si te notifican un lunes y tienes 10 días hábiles, el primer día es el martes; sin festivos por medio, el plazo acaba el lunes de dos semanas después.
- Un plazo **en meses o años** se cuenta desde el día siguiente y termina **el mismo día del mes de vencimiento** en que se produjo la notificación. Si ese día no existe, acaba el **último día del mes**: notificado el 31 de enero con un mes de plazo, terminas el último día de febrero.
- Si el último día del plazo es **inhábil**, se prorroga al **primer día hábil siguiente**.
- Un plazo **en horas** cuenta todas las horas de los días hábiles.

## Las notificaciones
Una **notificación** es la forma en que la Administración te comunica oficialmente una decisión. Tiene que enviarse **dentro de los diez días** siguientes a la fecha en que se dictó el acto, con el **texto íntegro** de la resolución, si pone fin o no a la vía administrativa, los **recursos** que caben, ante quién y en qué plazo (art. 40.2).
- Se practican **preferentemente por medios electrónicos**, y siempre por esa vía cuando el interesado está obligado a recibirlas así (art. 41.1).
- Una notificación electrónica se entiende practicada cuando **accedes a su contenido**. Si la vía electrónica es obligatoria para ti o la has elegido expresamente y pasan **diez días naturales** sin que la abras, se entiende **rechazada** (art. 43.2): se da por hecha y el procedimiento sigue.
- En **papel**, si no estás en casa puede recogerla **cualquier persona mayor de catorce años** que esté en el domicilio y se identifique. Si no hay nadie, se intenta **una sola vez más**, a una hora distinta y dentro de los **tres días siguientes** (art. 42.2).
- Si los interesados son **desconocidos**, se ignora el lugar de la notificación o no se ha podido practicar, se notifica con un **anuncio en el Boletín Oficial del Estado** (art. 44).

## Si no estás de acuerdo: los recursos
Un acto que infringe el ordenamiento jurídico es, como regla general, **anulable** (art. 48.1). Los vicios más graves, que enumera el art. 47, lo hacen **nulo de pleno derecho**. Para atacarlo, el ciudadano tiene los **recursos administrativos**, que se presentan ante la propia Administración contra las resoluciones y los actos de trámite que deciden el fondo, impiden continuar o causan indefensión (art. 112.1):
- El **recurso de alzada**, ante el superior jerárquico de quien dictó el acto, cuando este no pone fin a la vía administrativa. Se interpone en **un mes** si el acto es expreso, y la Administración tiene **tres meses** para resolverlo.
- El **recurso potestativo de reposición**, ante el mismo órgano que dictó el acto, cuando este sí pone fin a la vía administrativa. «Potestativo» quiere decir que es voluntario: se puede ir directamente a los tribunales. Plazo de **un mes** para interponerlo y **un mes** para resolverlo.
- El **recurso extraordinario de revisión**, contra actos ya firmes y solo por causas tasadas: **cuatro años** en el caso de error de hecho y **tres meses** en los demás.`,
    quiz: [
      {
        q: 'Te notifican un acto un lunes y tienes 10 días hábiles para recurrir. Sin festivos por medio, ¿cuándo acaba el plazo?',
        options: ['El jueves de la semana siguiente', 'El lunes de dos semanas después', 'El miércoles de la semana siguiente', 'Diez días naturales después del lunes'],
        answer: 1,
        why: 'Se empieza a contar el martes y se saltan sábados y domingos: martes a viernes (4), la semana siguiente (5 más) y el lunes (10).',
      },
      {
        q: '¿Quién puede elegir si se relaciona con la Administración en papel o por medios electrónicos?',
        options: ['Una empresa', 'Una persona física', 'Un abogado colegiado en un trámite de su profesión', 'Una asociación'],
        answer: 1,
        why: 'Art. 14.1. Las personas jurídicas y los profesionales colegiados están obligados a la vía electrónica (art. 14.2).',
      },
      {
        q: '¿Para cuál de estos trámites basta con identificarse, sin firmar?',
        options: ['Interponer un recurso', 'Presentar una solicitud', 'Consultar el estado de tramitación de tu expediente', 'Renunciar a un derecho'],
        answer: 2,
        why: 'El art. 11.2 solo exige firma para solicitudes, declaraciones responsables o comunicaciones, recursos, desistir y renunciar.',
      },
      {
        q: 'Una notificación electrónica obligatoria lleva diez días naturales a tu disposición y no la has abierto. ¿Qué pasa?',
        options: ['Es nula', 'Se entiende rechazada, se da por practicada y el procedimiento sigue', 'Se vuelve a enviar en papel', 'Se publica en el BOE'],
        answer: 1,
        why: 'Art. 43.2 de la Ley 39/2015.',
      },
      {
        q: 'Si la norma de un procedimiento no fija el plazo máximo para resolver, ¿cuál es?',
        options: ['Un mes', 'Tres meses', 'Seis meses', 'Un año'],
        answer: 1,
        why: 'Art. 21.3. El plazo que fije una norma no puede pasar de seis meses salvo que lo diga una ley o el Derecho de la UE.',
      },
      {
        q: 'Un plazo de un mes empieza a contar el día siguiente a una notificación del 31 de enero. ¿Cuándo acaba?',
        options: ['El 28 o 29 de febrero, el último día del mes', 'El 2 o 3 de marzo', 'El 31 de enero del año siguiente', 'Treinta días hábiles después'],
        answer: 0,
        why: 'Art. 30.4: acaba el mismo día del mes de vencimiento, y si ese día no existe, el último día del mes.',
      },
    ],
    exam: ['tai2019-P20', 'tai2024A-P10', 'tai2024A-P16', 'tai2025A-P22'],
    temas: ['B1T08', 'B1T09'],
  },
];
