// Ruta «Programación». Lecciones de tipo «code»: ejercicios de leer código.
//   - JavaScript: «¿qué imprime?». Tras responder se puede ejecutar de
//     verdad (engine/js, en un Worker aislado) y modificar el código. Las
//     pruebas ejecutan cada ejercicio y comprueban que la opción correcta
//     es exactamente lo que imprime.
//   - Java y C#: no se ejecutan. O se pregunta qué imprime (choice) o hay que
//     señalar la línea del error (task: 'line', answer = número de línea o
//     lista de líneas válidas) y decir si es de compilación o de ejecución.
//
// Campos de cada ejercicio: lang, code, q, y según el caso options +
// answer, o task: 'line' + answer + error ('compilación' | 'ejecución').
// why se muestra al acertar. endless: el código no termina (bucle
// infinito). output/error: lo que comprueba la prueba cuando las opciones
// describen la salida en vez de copiarla.
//
// Al final de cada lección van sus retos de programar (_retos.js): la
// lección se completa al resolver los ejercicios y los retos.

import { RETOS } from './_retos.js';
import { pgUmlDiagramas, pgUmlRelaciones, pgPatrones, pgPrincipios } from './_diseno.js';
import { pgLenguajes, pgPruebas, pgGestion } from './_bloque3.js';

const JS_NOTE = 'Responde primero. Después podrás pulsar **▶ Ejecutar** para verlo de verdad, cambiar el código y volver a probar.';

const lecciones = [
  {
    id: 'pg-js-tipos',
    type: 'code',
    title: 'JavaScript I: tipos y operadores',
    summary: 'typeof, == frente a ===, el + con textos, % y el operador ternario.',
    body: `En el examen no hay que escribir programas: hay que **leer código y predecir el resultado**. Para eso basta con conocer bien unas pocas reglas, y JavaScript tiene algunas que engañan a cualquiera que venga de otro lenguaje. Esta lección las repasa una a una.

## Qué es JavaScript
**JavaScript** es el lenguaje que ejecutan los navegadores para dar vida a las páginas web, y que también se usa en servidores (con Node.js). Sus características, tal como las pregunta el examen:
- Es **imperativo** (se escriben instrucciones que se ejecutan en orden) y admite también un estilo funcional.
- Es **dinámico** y **débilmente tipado**: una variable no tiene un tipo fijo, y el lenguaje convierte los tipos por su cuenta cuando mezclas, por ejemplo, un número y un texto.
- Está **basado en prototipos**: los objetos heredan directamente de otros objetos.
- Sus funciones son **de primera clase** (lo verás en la lección III).

**Trampa**: JavaScript **no tiene ninguna relación con la plataforma Java**; solo comparten el nombre, por una decisión de marketing de 1995. Y su versión con tipos, **TypeScript**, se traduce a JavaScript antes de ejecutarse.

## Variables y tipos
- \`let\` declara una variable cuyo valor puede cambiar, y \`const\`, una que no se puede volver a asignar. \`var\` es la forma antigua y tiene reglas raras (las verás en la lección III): evítala.
- Los tipos básicos son: \`number\` (números, sin distinguir enteros y decimales), \`string\` (texto), \`boolean\` (\`true\` o \`false\`), \`undefined\` (una variable sin valor), \`null\` (un valor vacío puesto a propósito), y los objetos y arrays (listas).
- \`typeof valor\` devuelve el nombre del tipo como texto. Dos sorpresas: \`typeof null\` es **"object"**, un error de diseño de 1995 que ya no se puede corregir sin romper la web, y un array también es "object" (para saber si algo es un array se usa \`Array.isArray()\`).

## Operadores que engañan
- **El + con textos**: si alguno de los dos lados es un texto, \`+\` **concatena** (pega) en vez de sumar: \`"2" + 2\` es \`"22"\`. Los demás operadores aritméticos (\`-\`, \`*\`, \`/\`) convierten a número: \`"2" - 2\` es \`0\`. Y se evalúa de izquierda a derecha: \`2 + 2 + "2"\` es \`4 + "2"\`, es decir, \`"42"\`.
- **== frente a ===**: \`==\` compara **convirtiendo los tipos** antes, así que \`1 == "1"\` y \`123 == '123'\` son **true**. \`===\` compara sin convertir y exige el mismo tipo: \`1 === "1"\` es false. La recomendación es usar siempre \`===\`. Caso especial: \`null == undefined\` es true.
- **NaN** (*Not a Number*) es el resultado de una operación numérica imposible, como convertir «hola» en número. Es tan raro que **no es igual a nada, ni a sí mismo**: \`NaN === NaN\` es false. Se comprueba con \`isNaN(x)\`, que primero convierte a número (\`isNaN("hola")\` es true) o con \`Number.isNaN(x)\`, que no convierte.
- **División y resto**: \`/\` no es una división entera: \`7 / 2\` es \`3.5\` (para quitar decimales, \`Math.floor\`). \`%\` es el **resto**: \`14 % 2\` es 0 (par) y \`7 % 2\` es 1 (impar).
- **Potencia**: \`**\` eleva, y tiene **más prioridad** que la multiplicación: \`4 * 3 ** 2\` es \`4 * 9 = 36\`.
- **Decimales inexactos**: \`0.1 + 0.2\` da \`0.30000000000000004\`, porque los ordenadores guardan los decimales en binario (coma flotante) y algunos no se pueden representar exactos. Por eso \`0.1 + 0.2 === 0.3\` es false.

## El ternario y los valores por defecto
- El **operador ternario** elige entre dos valores: \`condición ? siVerdadero : siFalso\`. Ejemplo del examen de 2025: con a = 10, b = 4 y c = 4, \`(a + b) % 2 == 0 ? c + 4 : c - 2\` → 14 % 2 es 0, la condición es verdadera, resultado **8**.
- En JavaScript, cualquier valor se puede tratar como verdadero o falso. Son **«falsos»** (*falsy*) solo seis: \`0\`, \`""\` (texto vacío), \`null\`, \`undefined\`, \`NaN\` y \`false\`. Todo lo demás es verdadero, incluido el texto \`"false"\`.
- \`a || b\` devuelve \`a\` si es verdadero y, si no, \`b\`: sirve para dar un valor por defecto (\`nombre || "Anónimo"\`). Su problema es que también salta con 0 o con "". Por eso existe \`a ?? b\`, que solo usa \`b\` cuando \`a\` es **null o undefined**: \`0 ?? 5\` es 0.

${JS_NOTE}`,
    exercises: [
      {
        lang: 'js',
        q: '¿Qué imprime? (Examen de 2025)',
        code: `const a = 10, b = 4, c = 4;
console.log((a + b) % 2 == 0 ? c + 4 : c - 2);`,
        options: ['8', '2', '6', '14'],
        answer: 0,
        why: '(10 + 4) % 2 es 0, así que la condición es verdadera y se evalúa c + 4 = 8.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `console.log("2" + 2);
console.log("2" - 2);
console.log(2 + 2 + "2");`,
        options: ['22\n0\n42', '4\n0\n42', '22\n0\n222', '22\nNaN\n42'],
        answer: 0,
        why: 'Con un texto, + concatena. El - siempre convierte a número. Y se evalúa de izquierda a derecha: 2 + 2 = 4, luego 4 + "2" = "42".',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `console.log(1 == "1");
console.log(1 === "1");
console.log(null == undefined);
console.log(NaN === NaN);`,
        options: ['true\nfalse\ntrue\nfalse', 'true\ntrue\ntrue\ntrue', 'false\nfalse\nfalse\nfalse', 'true\nfalse\nfalse\ntrue'],
        answer: 0,
        why: '== convierte tipos; === no. null == undefined es true por definición. NaN no es igual a nada, ni a sí mismo (se comprueba con Number.isNaN).',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `console.log(typeof 42);
console.log(typeof "42");
console.log(typeof null);
console.log(typeof [1, 2]);`,
        options: ['number\nstring\nobject\nobject', 'number\nstring\nnull\narray', 'number\nnumber\nobject\narray', 'int\nstring\nnull\nobject'],
        answer: 0,
        why: 'typeof null da "object" (un fallo de diseño de 1995 que ya no se puede cambiar) y los arrays son objetos. Para saber si algo es un array: Array.isArray().',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `const nombre = "";
console.log(nombre || "Anónimo");
console.log(0 ?? 5);
console.log(Boolean("false"));`,
        options: ['Anónimo\n0\ntrue', '\n0\nfalse', 'Anónimo\n5\nfalse', 'Anónimo\n5\ntrue'],
        answer: 0,
        why: '"" es falso, así que || pasa a "Anónimo". ?? solo salta con null o undefined, y 0 no lo es. Cualquier texto no vacío es verdadero, aunque diga "false".',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `console.log(7 / 2);
console.log(Math.floor(7 / 2));
console.log(7 % 2);
console.log(0.1 + 0.2 === 0.3);`,
        options: ['3.5\n3\n1\nfalse', '3\n3\n1\ntrue', '3.5\n4\n1\ntrue', '3.5\n3\n0\nfalse'],
        answer: 0,
        why: 'En JavaScript la división no es entera. Y 0.1 + 0.2 da 0.30000000000000004: los decimales en coma flotante no son exactos.',
      },
    ],
    exam: ['tai2025A-P40', 'tai2025X-P50', 'tai2025X-P52', 'tai2022-S1R1'],
  },
  {
    id: 'pg-js-control',
    type: 'code',
    title: 'JavaScript II: condiciones y bucles',
    summary: 'Lógica booleana, for, while, switch, i++ frente a ++i y bucles infinitos.',
    body: `Un programa no es una lista de órdenes que se ejecutan una vez cada una: toma **decisiones** (condiciones) y **repite** tareas (bucles). Las preguntas de examen sobre esto se resuelven siempre igual: siguiendo el código a mano, paso a paso, y apuntando el valor de cada variable.

## Lógica booleana
Los operadores lógicos combinan condiciones: \`&&\` (y: verdadero si **las dos** lo son), \`||\` (o: si **al menos una** lo es) y \`!\` (no: le da la vuelta). El método seguro: **primero resuelve cada comparación por separado** y después combínalas, respetando los paréntesis.

Ejemplo del examen de 2024, con a = 1, b = 2, c = 3: \`!(a == c) && (c > b)\`. a == c es falso, y \`!\` lo convierte en verdadero; c > b es verdadero. Verdadero && verdadero = **true**.

## if y switch
\`if (condición) { … } else if (otra) { … } else { … }\` ejecuta el primer bloque cuya condición se cumpla.

\`switch\` compara un valor con varios casos (\`case\`), usando la comparación estricta \`===\`. Su trampa: si un \`case\` no termina en \`break\`, la ejecución **sigue por el siguiente** caso, aunque no coincida (se llama *fall-through*, «caer»). Con nota = 'B', entra en el \`case 'B'\`, imprime «Bien», y como no hay break sigue por el \`case 'C'\` e imprime «Suficiente» hasta encontrar su break.

## Bucles
- \`for (let i = 0; i < n; i++) { … }\` tiene tres partes separadas por punto y coma: el **inicio** (se ejecuta una vez), la **condición** (se comprueba antes de cada vuelta) y el **paso** (se ejecuta al final de cada vuelta).
- \`while (condición) { … }\` comprueba la condición **antes** de cada vuelta: si es falsa desde el principio, no se ejecuta nunca.
- \`do { … } while (condición)\` comprueba **después**, así que el cuerpo se ejecuta **siempre al menos una vez**. Es igual en C, C++, Java y C#: lo preguntaron para C++ en 2019.
- Dentro de un bucle, \`continue\` salta directamente a la siguiente vuelta, y \`break\` sale del bucle.
- Para recorrer un array: \`for…of\` da sus **valores** y \`for…in\` da sus **índices** (las posiciones, y además como texto: "0", "1", "2").

## i++ frente a ++i
Los dos suman 1 a i, pero devuelven cosas distintas si los usas dentro de una expresión: \`i++\` devuelve el valor **antes** de sumar y \`++i\`, el valor **después**. Con i = 5: \`a = i++\` guarda 5 en a (y i pasa a 6); \`b = ++i\` primero sube i a 7 y guarda 7.

## Cómo seguir un bucle a mano
Haz una tabla con una columna por variable y una fila por vuelta. Ejemplo del supuesto de 2019:
\`\`\`
var i = 1, j = 0;
while (i < 7) { j += i; i += 2; }
return j;
\`\`\`
Vuelta 1: j = 1, i = 3. Vuelta 2: j = 4, i = 5. Vuelta 3: j = 9, i = 7. Ahora i < 7 es falso y sale: devuelve **9**. (\`j += i\` es la forma corta de \`j = j + i\`.)

## Bucles infinitos
Si nada dentro del bucle consigue que la condición llegue a ser falsa, el bucle no termina nunca. En el examen de 2024 cayó este: \`x=0; while x<100 do (x=x+1; print x; x=x-1;)\`. En cada vuelta x sube a 1, se imprime y vuelve a 0: nunca llega a 100. Tienes que verlo *antes* de ejecutarlo; aquí el simulador lo corta solo.

${JS_NOTE}`,
    exercises: [
      {
        lang: 'js',
        q: '¿Qué hace este programa? (Examen de 2024)',
        code: `let x = 0;
while (x < 100) {
  x = x + 1;
  console.log(x);
  x = x - 1;
}`,
        options: ['Imprime los números del 1 al 100', 'Imprime los impares del 1 al 99', 'Imprime los pares del 2 al 100', 'Imprime 1 sin parar: es un bucle infinito'],
        answer: 3,
        endless: true,
        why: 'En cada vuelta x sube a 1, se imprime y vuelve a 0. Nunca llega a 100.',
      },
      {
        lang: 'js',
        q: 'Con a = 1, b = 2, c = 3, d = 1, ¿qué imprime? (Examen de 2024)',
        code: `const a = 1, b = 2, c = 3, d = 1;
console.log(((a > b) || (a < c)) && ((a == c) || (a >= b)));
console.log(!(a == c) && (c > b));`,
        options: ['false\ntrue', 'true\ntrue', 'true\nfalse', 'false\nfalse'],
        answer: 0,
        why: 'Primera: (false || true) && (false || false) = true && false = false. Segunda: !(false) && true = true.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `let total = 0;
for (let i = 1; i <= 5; i++) {
  if (i % 2 === 0) continue;
  total += i;
}
console.log(total);`,
        options: ['9', '15', '6', '5'],
        answer: 0,
        why: 'continue se salta los pares: 1 + 3 + 5 = 9.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `const nota = 'B';
switch (nota) {
  case 'A':
    console.log('Excelente');
  case 'B':
    console.log('Bien');
  case 'C':
    console.log('Suficiente');
    break;
  default:
    console.log('Repite');
}`,
        options: ['Bien\nSuficiente', 'Bien', 'Bien\nSuficiente\nRepite', 'Excelente\nBien\nSuficiente'],
        answer: 0,
        why: 'Entra por el case "B" y, como no hay break, sigue por el "C" hasta su break.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `let i = 5;
const a = i++;
const b = ++i;
console.log(a, b, i);`,
        options: ['5 7 7', '6 7 7', '5 6 7', '6 6 6'],
        answer: 0,
        why: 'a = i++ guarda 5 y luego i pasa a 6. b = ++i primero suma (7) y luego lo guarda.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `let n = 10;
do {
  console.log(n);
  n++;
} while (n < 10);`,
        options: ['10', 'No imprime nada', '10\n11', 'Es un bucle infinito'],
        answer: 0,
        why: 'do…while ejecuta el cuerpo una vez antes de comprobar la condición.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `const notas = [7, 5, 9];
for (const i in notas) console.log(i);
for (const n of notas) console.log(n);`,
        options: ['0\n1\n2\n7\n5\n9', '7\n5\n9\n7\n5\n9', '0\n1\n2\n0\n1\n2', '7\n5\n9\n0\n1\n2'],
        answer: 0,
        why: 'for…in da los índices (como texto) y for…of, los valores.',
      },
    ],
    exam: ['tai2024A-P36', 'tai2024A-P34', 'tai2019-P38', 'tai2019-S1-8'],
  },
  {
    id: 'pg-js-funciones',
    type: 'code',
    title: 'JavaScript III: funciones, arrays y objetos',
    summary: 'Ámbito, closures, map/filter/reduce, referencias y desestructuración.',
    exam: ['tai2025X-S1-4', 'tai2022-S1R5', 'tai2019-PR5', 'tai2019-S1R1'],
    body: `Las funciones, los arrays (listas) y los objetos son el material con el que se construye cualquier programa en JavaScript. Esta lección explica cómo se comportan, con las sorpresas que el examen aprovecha.

## Funciones
Una **función** es un bloque de código con nombre que recibe **parámetros** y puede **devolver** un valor con \`return\`. Hay dos formas de escribirlas:
- \`function nombre(a, b = 1) { return a + b; }\`. El \`= 1\` es un **valor por defecto**: si se llama sin ese argumento, vale 1.
- La forma abreviada, **función flecha**: \`(a, b) => a + b\`.

Dos comportamientos que hay que conocer:
- **Hoisting** («elevación»): las funciones declaradas con \`function\` se pueden llamar **antes** de la línea donde están escritas, porque JavaScript las «sube» al principio.
- **Closure** (clausura): una función recuerda las variables del sitio donde se creó, aunque ese sitio ya haya terminado. Si una función \`contador()\` crea una variable \`n\` y devuelve otra función que la incrementa, cada llamada a \`contador()\` crea su propio \`n\` independiente.

Además, en JavaScript las funciones son **de primera clase**: son valores como cualquier otro, que se pueden guardar en variables, pasar como argumento a otra función y devolver. En el examen de 2019, la característica incorrecta era «proporciona funciones de segunda clase».

## Ámbito: let frente a var
El **ámbito** de una variable es la zona del código donde existe. \`let\` y \`const\` solo existen dentro del bloque de llaves \`{ }\` donde se declaran. \`var\` ignora los bloques: solo respeta los límites de las funciones. Por eso un \`var a = 2\` dentro de un \`if\` cambia la misma \`a\` de fuera, mientras que un \`let b = 2\` dentro crea otra \`b\` que desaparece al cerrar la llave.

## Arrays
Un **array** es una lista ordenada de valores: \`[4, 7, 9]\`. Tres métodos recorren el array y devuelven algo nuevo, sin modificar el original:
- \`filter(condición)\` se queda con los elementos que la cumplen: \`notas.filter(n => n >= 5)\`.
- \`map(transformación)\` transforma cada elemento: \`notas.map(n => n * 10)\`.
- \`reduce((acumulado, n) => …, inicio)\` los combina en un único valor, por ejemplo la suma.

\`sort()\` sin argumentos ordena **como texto**, carácter a carácter, así que \`[10, 9, 1, 100].sort()\` da \`[1, 10, 100, 9]\` ("10" va antes que "9" porque "1" < "9"). Para ordenar números: \`sort((a, b) => a - b)\`.

## Referencias y copias
Los arrays y objetos se guardan **por referencia**: la variable no contiene el array, sino la dirección donde está. Por eso \`const b = a\` **no copia** nada: \`a\` y \`b\` apuntan al mismo array, y un \`b.push(4)\` se ve también desde \`a\`. Para copiar se usa el **operador de propagación** \`...\`, que «despliega» los elementos:
- \`[...a]\` crea un array nuevo con los elementos de \`a\`.
- \`[...menuAdministrador, ...menuGestor]\` crea un **array nuevo** con los elementos del primero seguidos de los del segundo, sin modificar los originales y sin quitar duplicados. Es la pregunta del supuesto de 2025 extraordinario (en TypeScript funciona igual).
- \`{ ...obj }\` copia un objeto.

## Objetos y JSON
Un **objeto** agrupa datos con nombre: \`{ nombre: 'Lucía', notas: [8, 9] }\`. Se accede con un punto: \`alumno.nombre\`. Una propiedad que no existe da \`undefined\`, no un error. La **desestructuración** saca valores a variables de una vez: \`const { nombre } = alumno\`.

**JSON** (*JavaScript Object Notation*) es un formato de texto para intercambiar datos, con la misma forma que los objetos, pero más estricto: las claves van **siempre entre comillas dobles**. Dos métodos convierten entre los dos mundos:
- \`JSON.stringify(objeto)\` convierte un objeto en **texto** JSON.
- \`JSON.parse(texto)\` convierte un texto JSON en un **objeto** de JavaScript. Es la respuesta del supuesto de 2022.

## El DOM: leer la página desde JavaScript
En el navegador, la página HTML se representa como un árbol de objetos, el **DOM** (*Document Object Model*). \`document.getElementById("titulo")\` devuelve el elemento con ese \`id\`. Su texto es un nodo hijo: \`.firstChild.nodeValue\` lo lee, y \`.textContent\` también. Para \`<h1 id="titulo">Primer ejercicio TAI</h1>\`, cualquiera de las dos da «Primer ejercicio TAI» (supuesto de 2019).

${JS_NOTE}`,
    exercises: [
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `var a = 1;
let b = 1;
if (true) {
  var a = 2;
  let b = 2;
}
console.log(a, b);`,
        options: ['2 1', '1 1', '2 2', '1 2'],
        answer: 0,
        why: 'El var de dentro es la misma variable a (var no respeta bloques). El let b de dentro es otra variable que desaparece al cerrar la llave.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `function contador() {
  let n = 0;
  return () => ++n;
}
const c1 = contador();
const c2 = contador();
c1();
c1();
console.log(c1(), c2());`,
        options: ['3 1', '1 1', '3 3', '2 1'],
        answer: 0,
        why: 'Cada llamada a contador() crea su propio n. c1 lleva tres incrementos; c2, uno.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `const notas = [4, 7, 9, 3, 6];
const aprobadas = notas.filter(n => n >= 5);
console.log(aprobadas);
console.log(aprobadas.map(n => n * 10));
console.log(notas.reduce((s, n) => s + n, 0));`,
        options: ['[ 7, 9, 6 ]\n[ 70, 90, 60 ]\n29', '[ 4, 3 ]\n[ 40, 30 ]\n29', '[ 7, 9, 6 ]\n[ 70, 90, 60 ]\n22', '[ true, false ]\n[ 70, 90, 60 ]\n29'],
        answer: 0,
        why: 'filter deja 7, 9 y 6; map los multiplica; reduce suma todas las notas: 4 + 7 + 9 + 3 + 6 = 29.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `const a = [1, 2, 3];
const b = a;
const c = [...a];
b.push(4);
console.log(a.length, b.length, c.length);`,
        options: ['4 4 3', '3 4 3', '4 4 4', '3 4 4'],
        answer: 0,
        why: 'b es el mismo array que a (referencia), así que el push se ve en los dos. c es una copia.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `const alumno = { nombre: 'Lucía', notas: [8, 9] };
const { nombre, notas: [primera] } = alumno;
console.log(nombre, primera);
console.log(alumno.edad);
console.log(JSON.stringify(alumno));`,
        options: [
          'Lucía 8\nundefined\n{"nombre":"Lucía","notas":[8,9]}',
          'Lucía [ 8, 9 ]\nundefined\n{"nombre":"Lucía","notas":[8,9]}',
          'Lucía 8\nnull\n{nombre: Lucía, notas: [8, 9]}',
          'Lucía 8\nError: edad no existe',
        ],
        answer: 0,
        why: 'La desestructuración saca nombre y el primer elemento de notas. Una propiedad que no existe es undefined. JSON usa comillas dobles en las claves.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `console.log(saludo('Ana'));
function saludo(nombre = 'mundo') {
  return \`Hola, \${nombre}\`;
}
console.log(saludo());`,
        options: ['Hola, Ana\nHola, mundo', 'Error: saludo no está definida', 'Hola, Ana\nHola, undefined', 'undefined\nHola, mundo'],
        answer: 0,
        why: 'Las funciones declaradas con function se «elevan» y se pueden usar antes. Sin argumento, se usa el valor por defecto.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `console.log([10, 9, 1, 100].sort());
console.log([10, 9, 1, 100].sort((a, b) => a - b));`,
        options: ['[ 1, 10, 100, 9 ]\n[ 1, 9, 10, 100 ]', '[ 1, 9, 10, 100 ]\n[ 1, 9, 10, 100 ]', '[ 100, 10, 9, 1 ]\n[ 1, 9, 10, 100 ]', '[ 1, 9, 10, 100 ]\n[ 100, 10, 9, 1 ]'],
        answer: 0,
        why: 'Sin función, sort compara como texto: "10" va antes que "9" porque "1" < "9".',
      },
    ],
  },
  {
    id: 'pg-js-async',
    type: 'code',
    title: 'JavaScript IV: asincronía, fetch y errores',
    summary: 'El orden real de ejecución, fetch con then, async/await y try/catch.',
    body: `Una página web pide datos a un servidor y, mientras llegan, no puede quedarse congelada. JavaScript resuelve esto con la **asincronía**: las tareas que tardan (una petición por red, un temporizador) se lanzan y el programa sigue; cuando terminan, se ejecuta lo que estuviera esperando su resultado.

## El orden de ejecución
JavaScript tiene un solo hilo y sigue siempre este orden:
1. Primero, todo el código **síncrono** (normal), de arriba abajo.
2. Después, las **promesas** ya resueltas: lo que hay en un \`.then\` o tras un \`await\`. Se llaman *microtareas*.
3. Por último, los **temporizadores** (\`setTimeout\`), aunque sean de 0 milisegundos.

Así, si un programa imprime A, programa B con \`setTimeout(…, 0)\`, C con una promesa y D, el orden es **A, D, C, B**.

## Promesas y fetch
Una **promesa** es un objeto que representa un resultado que llegará más tarde. \`.then(función)\` indica qué hacer cuando llegue.

\`fetch(url)\` pide datos a una dirección web (por ejemplo, una API REST) y devuelve una promesa con la respuesta. La forma habitual, que cayó en el supuesto de 2025, encadena dos \`.then\`: uno para leer el cuerpo de la respuesta como JSON y otro para usar los datos:
\`\`\`
fetch("http://localhost:8080/alumnos")
  .then(response => response.json())
  .then(data => console.log(data));
\`\`\`
\`response.json()\` también es asíncrono (devuelve otra promesa), por eso hace falta el segundo \`.then\`. Y como fetch no bloquea, cualquier \`console.log\` escrito después del fetch se imprime **antes** que los datos.

## async y await
\`async\` y \`await\` permiten escribir lo mismo como si fuera código síncrono:
\`\`\`
async function cargar() {
  const r = await fetch(url);
  const datos = await r.json();
}
\`\`\`
Una función \`async\` se ejecuta de forma normal **hasta el primer \`await\`**; ahí cede el turno al resto del programa y continúa cuando llega el resultado. Siempre devuelve una promesa. En este simulador, \`http://localhost:8080/alumnos\` devuelve dos alumnos.

## Errores: try, catch y finally
Cuando algo falla, JavaScript **lanza** un error (una excepción). Si nadie lo captura, el programa **se detiene** y no se ejecuta nada más. Para capturarlo:
\`\`\`
try { … } catch (e) { … } finally { … }
\`\`\`
- Si algo falla dentro de \`try\`, se salta al \`catch\`, que recibe el error (\`e.name\` dice su tipo).
- \`finally\` se ejecuta **siempre**, haya error o no.

Dos errores típicos: leer una propiedad de \`null\` (\`null.nombre\`) lanza un **TypeError**, y \`JSON.parse\` de un texto que no es JSON válido (por ejemplo, con las claves sin comillas dobles) lanza un **SyntaxError**.

${JS_NOTE}`,
    exercises: [
      {
        lang: 'js',
        q: '¿En qué orden se imprimen las letras?',
        code: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');`,
        options: ['A\nD\nC\nB', 'A\nB\nC\nD', 'A\nD\nB\nC', 'A\nC\nD\nB'],
        answer: 0,
        why: 'Primero lo síncrono (A, D), luego las promesas (C) y al final los temporizadores (B), aunque sean de 0 ms.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime? (El endpoint devuelve dos alumnos: Lucía y Hugo.)',
        code: `fetch("http://localhost:8080/alumnos")
  .then(response => response.json())
  .then(data => console.log(data.length, data[0].nombre));
console.log('Petición enviada');`,
        options: ['Petición enviada\n2 Lucía', '2 Lucía\nPetición enviada', 'Petición enviada\nundefined', 'Promise { <pendiente> }'],
        answer: 0,
        why: 'fetch no bloquea: se imprime primero el mensaje y, cuando llega la respuesta, los datos.',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `async function cargar() {
  console.log('1');
  const r = await fetch("http://localhost:8080/alumnos");
  console.log('2');
  return (await r.json()).length;
}
cargar().then(n => console.log('3', n));
console.log('4');`,
        options: ['1\n4\n2\n3 2', '1\n2\n3 2\n4', '4\n1\n2\n3 2', '1\n2\n4\n3 2'],
        answer: 0,
        why: 'La función se ejecuta de forma síncrona hasta el primer await (imprime 1). Ahí cede el turno (4) y sigue cuando llega la respuesta (2, y luego 3).',
      },
      {
        lang: 'js',
        q: '¿Qué imprime?',
        code: `try {
  const x = null;
  console.log(x.nombre);
} catch (e) {
  console.log(e.name);
} finally {
  console.log('fin');
}`,
        options: ['TypeError\nfin', 'null\nfin', 'undefined\nfin', 'TypeError'],
        answer: 0,
        why: 'Leer una propiedad de null lanza un TypeError, que el catch captura. finally se ejecuta siempre.',
      },
      {
        lang: 'js',
        q: '¿Qué ocurre?',
        code: `const datos = JSON.parse('{"id": 1}');
console.log(datos.id);
JSON.parse("{id: 1}");
console.log('¿Llega aquí?');`,
        options: ['Imprime 1 y después se detiene con un SyntaxError', 'Imprime 1 y «¿Llega aquí?»', 'Se detiene con un SyntaxError sin imprimir nada', 'Imprime 1, undefined y «¿Llega aquí?»'],
        answer: 0,
        output: '1',
        error: 'SyntaxError',
        why: 'En JSON las claves van entre comillas dobles. El error no se captura, así que el programa se detiene y la última línea no se ejecuta.',
      },
    ],
    exam: ['tai2025A-S1-13'],
  },
  {
    id: 'pg-java',
    type: 'code',
    title: 'Java: leer código y encontrar el error',
    summary: 'Primitivos frente a objetos, equals, excepciones, división entera y herencia.',
    body: `En los supuestos te enseñan una clase Java y preguntan si compila, qué imprime o dónde falla, y en el test caen preguntas sobre el lenguaje. **Java** es un lenguaje **orientado a objetos** y de **tipado estático**: cada variable tiene un tipo fijo que se comprueba al compilar. El código se compila con \`javac\` a *bytecode*, que ejecuta la máquina virtual (JVM). Esto es lo que más se repite.

## Tipos primitivos y objetos
- Los **tipos primitivos** (\`int\`, \`double\`, \`boolean\`, \`char\`…) guardan un valor simple y **no son objetos**: **no tienen métodos**. Por eso, en el supuesto de 2025, \`idAlumno.equals(id)\` con un \`int\` no compila; dos \`int\` se comparan con \`==\`.
- Con **objetos** (\`String\`, \`Integer\`…), \`==\` compara si son **el mismo objeto** en memoria, y \`equals\` si tienen **el mismo contenido**. \`new String("TAI")\` crea otro objeto: \`a == b\` es false y \`a.equals(b)\` es true. Los textos se comparan siempre con \`equals\`.

## Operadores que engañan
- **División entera**: entre dos enteros, \`7 / 2\` da \`3\`, aunque lo guardes en un \`double\` (quedaría 3.0). Para tener decimales hay que convertir uno de los dos: \`(double) a / b\` da 3.5.
- **\`^\` no es una potencia**: en Java (y en C, C# o JavaScript) es el **XOR bit a bit**. Con x = 6 e y = 3: 110 XOR 011 = 101, es decir, **5**. La potencia es \`Math.pow(x, y)\`.

## Reglas del compilador
- Un método que devuelve algo debe hacer \`return\` **en todos los caminos posibles**, o no compila («missing return statement»), aunque tú veas que las condiciones lo cubren todo.
- \`final\` delante de una variable impide volver a asignarla. Delante de una **clase**, impide **heredar** de ella: \`final class Ejercicio\` (supuesto de 2019). *closed* o *immutable* no son palabras de Java.

## Excepciones
Una **excepción** es un error que se produce durante la ejecución. Java distingue dos clases:
- Las **comprobadas** (*checked*, como \`IOException\` o \`FileNotFoundException\`) representan fallos previsibles (que no exista un fichero). El compilador obliga a tratarlas: capturarlas con \`try/catch\` o declararlas en el método con \`throws\`. Si no, **no compila**.
- Las **no comprobadas** (\`NullPointerException\` al usar algo que vale null, \`ArrayIndexOutOfBoundsException\` al salirte de un array, \`IllegalArgumentException\` para un argumento inválido) no se exigen, y saltan **al ejecutar**.

## Probar con JUnit
**JUnit** es la herramienta estándar de pruebas unitarias en Java. Cada prueba es un método marcado con \`@Test\`, y se usan **aserciones** para comprobar resultados: \`assertEquals(esperado, real)\`. Para comprobar que un método **lanza una excepción**, se usa \`assertThrows\` con la clase de la excepción y una función flecha con el código que debe fallar:
\`\`\`
@Test
void testException() {
    AlumnoService service = new AlumnoService();
    assertThrows(IllegalArgumentException.class, () -> service.obtenerMatriculas(-1));
}
\`\`\`
Es la respuesta del supuesto de 2025.

## Clases, herencia e interfaces
- Una clase **hereda** de otra con \`extends\`, y **implementa** interfaces con \`implements\` (puede implementar varias, separadas por comas). Una **interfaz** es un contrato: una lista de métodos que la clase se compromete a tener.
- Una clase **\`abstract\`** puede no estar implementada o estarlo de forma incompleta (con métodos abstractos, sin cuerpo). **No se puede instanciar** (no se puede hacer \`new\`), pero sí se puede heredar de ella.
- **Sobrescritura** (*overriding*): la subclase redefine un método heredado con la **misma firma** (mismo nombre y mismos parámetros), marcado con \`@Override\`, para especializar su comportamiento. Se ejecuta siempre el método del objeto real: si \`Animal a = new Perro()\`, \`a.sonido()\` da «Guau». Eso es el **polimorfismo**.
- **Sobrecarga** (*overloading*): varios métodos con el mismo nombre y **distintos parámetros** en la misma clase.

## Visibilidad
Los modificadores de acceso dicen quién puede usar un atributo o método:
- \`public\`: **cualquier** clase. Es lo que pedía el supuesto de 2022 para acceder directamente a los atributos «desde cualquier otro objeto, sin mediación de métodos».
- \`protected\`: el mismo paquete y las subclases.
- sin modificador: solo el mismo paquete.
- \`private\`: solo la propia clase (lo habitual para los atributos, con *getters* y *setters*).

## La biblioteca estándar
- **Colecciones**: \`List\` (lista ordenada, admite duplicados), **\`Set\`** (conjunto: **no admite duplicados**) y \`Map\` (pares clave-valor). \`Collection\` es la interfaz raíz y no impone nada.
- **Streams**: procesan colecciones como en JavaScript. Para contar los asientos de 2026: \`asientos.stream().filter(n -> n.getAñoPresentacion() == 2026).count()\`. \`filter\` se queda con los que cumplen y \`count\` los cuenta.
- **Fechas** (\`java.time\`): \`LocalDate\` solo guarda la fecha, \`LocalTime\` solo la hora y **\`LocalDateTime\`** las dos a la vez.
- **StringBuilder**: los \`String\` de Java son **inmutables**, así que concatenar en un bucle crea un objeto nuevo en cada vuelta. \`StringBuilder\` (de \`java.lang\`) concatena sobre un búfer modificable y es mucho más eficiente.
- **Bases de datos**: para conectarse usando un *DataSource* (una conexión configurada en el servidor de aplicaciones) se usan **\`javax.naming\`** (JNDI, el servicio de nombres con el que se localiza) y **\`javax.sql\`** (que define DataSource). \`java.database\` no existe.

## Compilación o ejecución
- **Error de compilación**: \`javac\` se niega a generar el programa (tipos incompatibles, sintaxis, métodos que no existen, excepciones comprobadas sin tratar).
- **Error de ejecución**: compila, pero falla al ejecutarse con una excepción.

En los ejercicios de «¿dónde está el error?», pulsa la línea en la que salta.`,
    exercises: [
      {
        lang: 'java',
        task: 'line',
        q: '¿Qué línea impide compilar con javac Alumno.java? (Supuesto de 2025)',
        code: `public class Alumno {
    private int idAlumno;

    public boolean esAlumno(int id) {
        if (idAlumno.equals(id)) {
            return true;
        }
        return false;
    }
}`,
        answer: 5,
        error: 'compilación',
        why: 'idAlumno es un int, un tipo primitivo: no tiene métodos. Se compara con idAlumno == id.',
      },
      {
        lang: 'java',
        q: '¿Qué imprime?',
        code: `String a = "TAI";
String b = new String("TAI");
System.out.println(a == b);
System.out.println(a.equals(b));`,
        options: ['false\ntrue', 'true\ntrue', 'true\nfalse', 'No compila'],
        answer: 0,
        why: 'new String crea otro objeto: == compara referencias (false) y equals compara el contenido (true).',
      },
      {
        lang: 'java',
        task: 'line',
        q: '¿En qué línea salta el error?',
        code: `int[] notas = {7, 5, 9};
int suma = 0;
for (int i = 0; i <= notas.length; i++) {
    suma += notas[i];
}
System.out.println(suma);`,
        answer: [4, 3],
        error: 'ejecución',
        why: 'Compila, pero cuando i vale 3 se accede a notas[3], que no existe: ArrayIndexOutOfBoundsException en la línea 4. La causa está en la 3: debería ser i < notas.length.',
      },
      {
        lang: 'java',
        q: '¿Qué imprime?',
        code: `int a = 7, b = 2;
double r = a / b;
System.out.println(r);
System.out.println(a % b);
System.out.println((double) a / b);`,
        options: ['3.0\n1\n3.5', '3.5\n1\n3.5', '3\n1\n3.5', '3.0\n1\n3.0'],
        answer: 0,
        why: 'a / b es una división entera (3) antes de guardarse en el double (3.0). Convirtiendo uno de los dos a double se obtiene 3.5.',
      },
      {
        lang: 'java',
        task: 'line',
        q: 'Este método no compila. ¿Dónde lo señala javac?',
        code: `public static String nota(int n) {
    if (n >= 5) {
        return "Apto";
    } else if (n < 5) {
        return "No apto";
    }
}`,
        answer: 7,
        error: 'compilación',
        why: '«missing return statement»: aunque nosotros veamos que las dos condiciones cubren todo, el compilador no lo deduce y exige un return al final (o un else sin condición).',
      },
      {
        lang: 'java',
        task: 'line',
        q: '¿Qué línea no compila?',
        code: `public class Config {
    private static final int MAX = 10;

    public static void main(String[] args) {
        MAX = 20;
        System.out.println(MAX);
    }
}`,
        answer: 5,
        error: 'compilación',
        why: 'MAX es final: una vez asignada no se puede cambiar.',
      },
      {
        lang: 'java',
        task: 'line',
        q: 'Se ejecuta sin argumentos (java Main). ¿Dónde falla?',
        code: `public static void main(String[] args) {
    String nombre = null;
    if (args.length > 0) {
        nombre = args[0];
    }
    System.out.println(nombre.length());
}`,
        answer: 6,
        error: 'ejecución',
        why: 'Sin argumentos, nombre sigue siendo null y llamar a length() lanza NullPointerException.',
      },
      {
        lang: 'java',
        task: 'line',
        q: '¿Qué línea no compila?',
        code: `import java.io.FileReader;

public class Lector {
    public static void main(String[] args) {
        FileReader f = new FileReader("datos.txt");
        System.out.println("Abierto");
    }
}`,
        answer: 5,
        error: 'compilación',
        why: 'El constructor puede lanzar FileNotFoundException, una excepción comprobada: hay que capturarla (try/catch) o declararla (throws) en main.',
      },
      {
        lang: 'java',
        q: '¿Qué imprime?',
        code: `class Animal {
    String sonido() { return "..."; }
}

class Perro extends Animal {
    @Override
    String sonido() { return "Guau"; }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Perro();
        System.out.println(a.sonido());
    }
}`,
        options: ['Guau', '...', 'No compila: a es un Animal', 'null'],
        answer: 0,
        why: 'Es sobrescritura: se ejecuta el método del objeto real (un Perro), no el del tipo de la variable. Es el polimorfismo.',
      },
    ],
    exam: ['tai2025A-S1-6', 'tai2025A-S1-5', 'tai2025A-P46', 'tai2024A-S1-11', 'tai2025X-S1-7', 'tai2022-S1-2', 'tai2022-S1-3', 'tai2022-S1-11', 'tai2019-P40', 'tai2019-P41', 'tai2019-P46', 'tai2019-S1-11', 'tai2019-S1-12'],
  },
  {
    id: 'pg-csharp',
    type: 'code',
    title: 'C# y .NET: leer código y encontrar el error',
    summary: 'Tipos anulables, async Task, cadenas, LINQ y excepciones.',
    body: `**C#** (se lee «C sharp») es el lenguaje principal de **.NET**, la plataforma de desarrollo de Microsoft. Se parece mucho a Java, pero tiene diferencias que el examen aprovecha.

## La plataforma .NET
- **.NET** es un proyecto de **código abierto** (licencia MIT, gestionado por la .NET Foundation), de **Microsoft** (no de Google), y sirve para aplicaciones web, de escritorio, en la nube o móviles.
- Sus lenguajes oficiales son **C#, F# y Visual Basic**. Java, R o PHP no son lenguajes de .NET.
- El **CLR** (*Common Language Runtime*, entorno común de ejecución) es la pieza que ejecuta el código: gestiona la memoria, la **recolección de basura** (libera automáticamente la memoria que ya no se usa) y el manejo de **excepciones**. Es el equivalente a la máquina virtual de Java.
- **NuGet** es el **administrador de paquetes** de .NET: el repositorio de bibliotecas y la herramienta para instalarlas. Desde la línea de órdenes, en .NET 10: \`dotnet package add Microsoft.EntityFrameworkCore\` (la forma clásica, \`dotnet add package\`, sigue funcionando).
- Un **POCO** (*Plain Old CLR Object*) es una clase sencilla que solo guarda datos en propiedades y campos, sin heredar ni implementar nada de ningún framework. Según la plantilla oficial, no es lo propio de un POCO contener eventos y delegados.

## Tipos anulables
Un \`int\` no puede valer \`null\`. Para indicar que un dato es **opcional** se usa un **tipo anulable**: \`int?\` (que es la abreviatura de \`Nullable<int>\`). Por eso, en el supuesto de 2024, \`Telefono = null\` no compila si Telefono es \`int\`, y la forma de indicar la opcionalidad es \`int? Telefono\`. \`telefono.HasValue\` dice si tiene valor.

Dos operadores para trabajar con nulos sin errores:
- \`??\` da un **valor por defecto** si lo de la izquierda es null: \`telefono ?? 0\`.
- \`?.\` solo accede si no es null; si lo es, el resultado es null en lugar de un error: \`email?.Length\`.

## Diferencias con Java
- **Cadenas**: en C#, \`==\` entre \`string\` compara el **contenido** (al revés que en Java).
- \`bool\` se imprime como **True** y **False**, con mayúscula.
- \`var\` deduce el tipo del valor inicial: \`var total = 10\` es un int. Sin valor inicial (\`var total;\`) **no compila**, porque no hay de dónde deducirlo.
- **Interpolación de cadenas**: \`$"Hola {nombre}"\` sustituye lo que hay entre llaves por su valor (y puede ser una expresión, como \`{edad + 1}\`). Sin el \`$\` delante, las llaves se imprimen tal cual.
- **Arrays**: los corchetes van tras el tipo, \`int[] arrayEnteros = new[] {1, 2, 3};\` (también \`new int[] {1, 2, 3}\` o simplemente \`{1, 2, 3}\`).

## Asincronía
Un método asíncrono se declara con \`async\` y debe devolver **\`Task\`** (si no devuelve nada) o **\`Task<T>\`** (si devuelve un valor de tipo T); dentro, se espera con \`await\`. \`public async int DevolverDato()\` no compila: lo correcto es \`public async Task<int> DevolverDato()\`. En el supuesto de 2025, la forma correcta de definir DevolverDato era \`async Task DevolverDato()\`.

## LINQ
**LINQ** (*Language Integrated Query*) permite consultar colecciones con métodos encadenados, como los de JavaScript: \`Where\` filtra, \`Select\` transforma, \`Count\` cuenta y \`ToList\` convierte el resultado en una lista. Con **Entity Framework Core** (EF Core, la biblioteca que traduce objetos de C# a tablas de una base de datos), esas mismas consultas se traducen a SQL. El supuesto de 2025 extraordinario pedía los usuarios cuyo primer apellido contiene un texto:
\`\`\`
await context.Usuarios.Where(u => u.Apellido1.Contains(texto)).ToListAsync();
\`\`\`
\`Contains\` se traduce a \`LIKE '%texto%'\` y \`ToListAsync()\` ejecuta la consulta de forma asíncrona. \`string\` no tiene un método \`Like\`.

## using y Dispose
Algunos objetos (una conexión a base de datos, un fichero) ocupan recursos que hay que liberar llamando a su método \`Dispose()\`. El bloque **\`using\`** lo hace automáticamente al salir de las llaves, aunque se produzca una excepción:
\`\`\`
using (SqlConnection conn = new SqlConnection(connString)) { conn.Open(); }
\`\`\`
Es la respuesta del supuesto de 2019.

## Excepciones típicas al ejecutar
\`DivideByZeroException\` (dividir un entero entre 0; con \`double\` daría infinito), \`ArgumentOutOfRangeException\` (acceder a una posición que no existe en una lista) y \`NullReferenceException\` (usar algo que vale null).`,
    exercises: [
      {
        lang: 'csharp',
        task: 'line',
        q: '¿Qué línea no compila? (Como en el supuesto de 2024)',
        code: `public class Interesado
{
    public string Nombre { get; set; }
    public int Telefono { get; set; }

    public void BorrarTelefono()
    {
        Telefono = null;
    }
}`,
        answer: 8,
        error: 'compilación',
        why: 'Un int no admite null. Para un teléfono opcional se declara int? Telefono.',
      },
      {
        lang: 'csharp',
        task: 'line',
        q: '¿Qué línea no compila? (Como en el supuesto de 2025)',
        code: `public async int DevolverDato()
{
    await Task.Delay(100);
    return 42;
}`,
        answer: 1,
        error: 'compilación',
        why: 'Un método async debe devolver Task, Task<T> o void (solo para eventos). Lo correcto: public async Task<int> DevolverDato().',
      },
      {
        lang: 'csharp',
        q: '¿Qué imprime?',
        code: `string a = "TAI";
string b = new string(new[] { 'T', 'A', 'I' });
Console.WriteLine(a == b);
Console.WriteLine(a.Equals(b));`,
        options: ['True\nTrue', 'False\nTrue', 'true\ntrue', 'False\nFalse'],
        answer: 0,
        why: 'En C#, == entre string compara el contenido. Y los bool se imprimen con mayúscula.',
      },
      {
        lang: 'csharp',
        q: '¿Qué imprime?',
        code: `int? telefono = null;
string? email = null;
Console.WriteLine(telefono ?? 0);
Console.WriteLine(email?.Length ?? -1);
Console.WriteLine(telefono.HasValue);`,
        options: ['0\n-1\nFalse', 'null\n-1\nFalse', '0\n0\nfalse', 'Lanza NullReferenceException'],
        answer: 0,
        why: '?? da 0 porque telefono es null. email?.Length es null (sin error) y ?? da -1. HasValue indica si el anulable tiene valor.',
      },
      {
        lang: 'csharp',
        task: 'line',
        q: '¿Qué línea no compila?',
        code: `var total;
total = 10;
Console.WriteLine(total);`,
        answer: 1,
        error: 'compilación',
        why: 'var deduce el tipo del valor inicial: sin inicializar no puede saber qué tipo es. Lo correcto: var total = 10; o int total;.',
      },
      {
        lang: 'csharp',
        q: '¿Qué imprime?',
        code: `var notas = new List<int> { 4, 7, 9, 3, 6 };
var aprobadas = notas.Where(n => n >= 5).Select(n => n * 10);
Console.WriteLine(string.Join(", ", aprobadas));
Console.WriteLine(notas.Count(n => n < 5));`,
        options: ['70, 90, 60\n2', '7, 9, 6\n2', '70, 90, 60\n3', 'System.Linq.Enumerable+…\n2'],
        answer: 0,
        why: 'Where deja 7, 9 y 6, Select los multiplica por 10 y string.Join los une. Hay dos notas por debajo de 5.',
      },
      {
        lang: 'csharp',
        task: 'line',
        q: '¿En qué línea falla al ejecutarse?',
        code: `int alumnos = 0;
int plazas = 30;
Console.WriteLine("Calculando ratio...");
int ratio = plazas / alumnos;
Console.WriteLine(ratio);`,
        answer: 4,
        error: 'ejecución',
        why: 'Dividir un entero entre 0 lanza DivideByZeroException al ejecutar. (Con double no fallaría: daría infinito.)',
      },
      {
        lang: 'csharp',
        q: '¿Qué imprime?',
        code: `string nombre = "Hugo";
int edad = 30;
Console.WriteLine($"{nombre} tiene {edad + 1} años");
Console.WriteLine("{nombre} tiene {edad} años");`,
        options: ['Hugo tiene 31 años\n{nombre} tiene {edad} años', 'Hugo tiene 31 años\nHugo tiene 30 años', 'Hugo tiene 301 años\n{nombre} tiene {edad} años', 'No compila'],
        answer: 0,
        why: 'Solo las cadenas con $ delante interpolan: dentro de las llaves se evalúa la expresión (30 + 1).',
      },
      {
        lang: 'csharp',
        task: 'line',
        q: '¿En qué línea falla al ejecutarse?',
        code: `var lista = new List<string> { "a", "b" };
Console.WriteLine(lista.Count);
Console.WriteLine(lista[2]);`,
        answer: 3,
        error: 'ejecución',
        why: 'La lista tiene 2 elementos (índices 0 y 1): lista[2] lanza ArgumentOutOfRangeException.',
      },
    ],
    exam: ['tai2024A-S1-20', 'tai2025A-S1-9', 'tai2025A-P48', 'tai2025X-P45', 'tai2025X-S1-5', 'tai2025X-S1-6', 'tai2022-P48', 'tai2022-P49', 'tai2019-P47', 'tai2019-S1-13', 'tai2019-S1-14'],
  },
];

// Cada lección de código termina con sus retos de programar (ver _retos.js).
// Al final, el diseño orientado a objetos: UML, patrones y principios.
export const programacion = [...lecciones.map((l) => ({ ...l, challenges: RETOS[l.id] ?? [] })), pgUmlDiagramas, pgUmlRelaciones, pgPatrones, pgPrincipios, pgLenguajes, pgPruebas, pgGestion];
