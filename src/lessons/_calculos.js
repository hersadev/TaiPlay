// Lecciones de cálculo con ejercicios generados al azar (tipo «drill», ver
// engine/drills). Cada una se intercala en su ruta: numeración y
// almacenamiento en «Empieza desde cero», crontab en Linux, y puertos e
// IPv6 en Redes.

import { drillGoal } from './_drillHelpers.js';

export const fBases = {
  id: 'f-bases',
  type: 'drill',
  title: 'Practica: binario, octal, hexadecimal y bits',
  summary: 'Cambios de base y operaciones AND, OR, XOR y desplazamientos, generados al azar.',
  exam: ['tai2024A-P20'],
  body: `Aquí no hay que memorizar nada: hay que **soltar la mano** con los cambios de base. Cada ejercicio se genera al azar y, si fallas, ves el cálculo paso a paso. Antes de empezar, repasa los procedimientos: todos salen de una sola idea, la del valor de cada posición.

## Qué es una base
La **base** de un sistema de numeración es el número de símbolos distintos que usa para escribir cifras:
- el **decimal** (base 10), el de siempre, usa 10: del 0 al 9;
- el **binario** (base 2), el que usa el ordenador por dentro, usa 2: el 0 y el 1;
- el **octal** (base 8) usa 8: del 0 al 7 (el 8 y el 9 no existen en octal);
- el **hexadecimal** (base 16) necesita 16 símbolos, y como solo hay diez cifras, añade seis letras: **A = 10, B = 11, C = 12, D = 13, E = 14 y F = 15**.

Lo que tienen en común es que **cada posición vale la base multiplicada por la posición de su derecha**. En decimal lo haces sin pensar: en 352, el 2 son unidades, el 5 son decenas (×10) y el 3 son centenas (×100). En binario cada posición vale el doble que la anterior; en octal, 8 veces más; en hexadecimal, 16 veces más.

Por eso un mismo número escrito, como \`10\`, vale cosas distintas según la base: en decimal es diez, en binario es **2**, en octal es **8** y en hexadecimal es **16**. Para no confundirse, se suele marcar la base: con un subíndice (10₂), con un prefijo (\`0b1010\` en binario, \`0o17\` en octal, \`0x2C\` en hexadecimal) o con una **h** al final (\`2Ch\`).

## Los pesos de cada posición
El **peso** de una posición es lo que vale un 1 colocado en ella. Se cuentan desde la **derecha**, empezando por 1, y cada uno es el anterior multiplicado por la base:

| Base | Pesos, de derecha a izquierda |
|---|---|
| Binario (2) | 1, 2, 4, 8, 16, 32, 64, 128, 256… |
| Octal (8) | 1, 8, 64, 512, 4096… |
| Hexadecimal (16) | 1, 16, 256, 4096… |

Los pesos del binario hasta el 128 conviene sabérselos de memoria: salen en casi todos los ejercicios, también en los de subredes.

## Los primeros 16 números en las cuatro bases
Esta tabla es la clave de los atajos de más abajo. No hace falta memorizarla: cada fila de binario se construye sumando los pesos 8, 4, 2 y 1. Por ejemplo, 13 = 8 + 4 + 1, así que en binario tiene un 1 en las posiciones del 8, del 4 y del 1, y un 0 en la del 2: \`1101\`.

| Decimal | Binario (4 bits) | Octal | Hexadecimal |
|---|---|---|---|
| 0 | 0000 | 0 | 0 |
| 1 | 0001 | 1 | 1 |
| 2 | 0010 | 2 | 2 |
| 3 | 0011 | 3 | 3 |
| 4 | 0100 | 4 | 4 |
| 5 | 0101 | 5 | 5 |
| 6 | 0110 | 6 | 6 |
| 7 | 0111 | 7 | 7 |
| 8 | 1000 | 10 | 8 |
| 9 | 1001 | 11 | 9 |
| 10 | 1010 | 12 | A |
| 11 | 1011 | 13 | B |
| 12 | 1100 | 14 | C |
| 13 | 1101 | 15 | D |
| 14 | 1110 | 16 | E |
| 15 | 1111 | 17 | F |

## De cualquier base a decimal
Se multiplica **cada cifra por el peso de su posición** y se suman los resultados. Los ceros no aportan nada, así que se pueden saltar.

**Desde binario**, como cada cifra es 0 o 1, basta con **sumar los pesos donde hay un 1**:
- \`1011\`: los pesos son 8, 4, 2 y 1, y hay unos en el 8, el 2 y el 1 → 8 + 2 + 1 = **11**.
- \`1100 1010\`: los pesos son 128, 64, 32, 16, 8, 4, 2 y 1; hay unos en el 128, el 64, el 8 y el 2 → 128 + 64 + 8 + 2 = **202**.

**Desde octal**, con pesos 64, 8 y 1:
- \`17\` → 1×8 + 7×1 = 8 + 7 = **15**.
- \`755\` (el de \`chmod 755\`) → 7×64 + 5×8 + 5×1 = 448 + 40 + 5 = **493**.

**Desde hexadecimal**, con pesos 256, 16 y 1, y cambiando antes cada letra por su valor:
- \`2C\`: C vale 12 → 2×16 + 12×1 = 32 + 12 = **44**.
- \`FF\`: F vale 15 → 15×16 + 15×1 = 240 + 15 = **255**, el número más alto que cabe en un byte.
- \`1A3\`: A vale 10 → 1×256 + 10×16 + 3×1 = 256 + 160 + 3 = **419**.

## De decimal a otra base
Aquí se hace el camino contrario con **divisiones sucesivas**: se divide el número entre la base y se apunta el **resto**; luego se divide el cociente (el resultado de la división, sin decimales) y se apunta su resto, y así hasta que el cociente sea 0. El resultado son **los restos leídos de abajo arriba**: el último resto es la cifra de la izquierda.

Ejemplo, **44 a binario** (dividiendo entre 2):

\`\`\`
44 ÷ 2 = 22   resto 0   ↑
22 ÷ 2 = 11   resto 0   │
11 ÷ 2 =  5   resto 1   │  se lee
 5 ÷ 2 =  2   resto 1   │  de abajo
 2 ÷ 2 =  1   resto 0   │  arriba
 1 ÷ 2 =  0   resto 1   │
\`\`\`

Leídos de abajo arriba: **101100**. Comprobación: 32 + 8 + 4 = 44.

Ejemplo, **100 a octal** (dividiendo entre 8): 100 ÷ 8 = 12, resto 4; 12 ÷ 8 = 1, resto 4; 1 ÷ 8 = 0, resto 1. De abajo arriba: **144**. Comprobación: 1×64 + 4×8 + 4 = 100.

Ejemplo, **300 a hexadecimal** (dividiendo entre 16): 300 ÷ 16 = 18, resto 12, que se escribe **C**; 18 ÷ 16 = 1, resto 2; 1 ÷ 16 = 0, resto 1. De abajo arriba: **12C**. Ojo: un resto de 10 a 15 siempre se escribe con su letra.

**Atajo para binario: restar pesos.** En lugar de dividir, busca el peso más grande que quepa en el número, réstalo y repite con lo que sobra. Cada peso usado es un 1 y cada peso que te saltas, un 0:
- **44**: cabe el 32 (sobran 12), no cabe el 16, cabe el 8 (sobran 4), cabe el 4 (sobra 0), no hacen falta ni el 2 ni el 1. Pesos 32, 16, 8, 4, 2, 1 → \`101100\`.
- **200**: 128 (sobran 72), 64 (sobran 8), ni 32 ni 16, 8 (sobra 0) → \`11001000\`.

## El atajo entre binario, hexadecimal y octal
Entre estas tres bases no hace falta pasar por decimal, gracias a una casualidad muy útil: 16 = 2⁴ y 8 = 2³. Por eso **una cifra hexadecimal son exactamente 4 bits** y **una cifra octal son exactamente 3 bits**, y cada grupo de bits se traduce por separado con la tabla de arriba.

**De binario a hexadecimal**: se hacen grupos de **4 bits empezando por la derecha**. Si el grupo de la izquierda se queda corto, se rellena con ceros a la izquierda (no cambian el valor, igual que 007 es 7). Luego se traduce cada grupo:
- \`1100 0011 1101\` → 1100 = 12 = C, 0011 = 3, 1101 = 13 = D → **C3D**.
- \`101101\` → se rellena a \`0010 1101\` → 2 y D → **2D**.
- \`11111111\` → \`1111 1111\` → **FF**.

**De binario a octal**: lo mismo, con grupos de **3 bits**:
- \`010 001 111\` → 2, 1, 7 → **217**.
- \`101101\` → \`101 101\` → 5 y 5 → **55**. Es el mismo número que el 2D de antes (45 en decimal), escrito en otra base.
- \`11111111\` → se rellena a \`011 111 111\` → **377**.

**Al revés**, cada cifra se convierte en su grupo de bits, siempre completo:
- Hexadecimal \`A7\` → A = 1010 y 7 = 0111 → **1010 0111**.
- Hexadecimal \`3F\` → 3 = 0011 y F = 1111 → **0011 1111**, es decir, **111111** (los ceros de la izquierda del todo se pueden quitar).
- Octal \`644\` → 6 = 110, 4 = 100, 4 = 100 → **110 100 100**. Es el \`chmod 644\` de Linux: cada grupo de 3 bits son los permisos rw-, r-- y r--.

**Entre octal y hexadecimal** se pasa por binario y se reagrupa. Ejemplo, hexadecimal \`2F\` a octal: 2F → \`0010 1111\` → se quitan los ceros de la izquierda (\`101111\`) y se agrupa de 3 en 3 → \`101 111\` → **57**. Comprobación: 2F = 2×16 + 15 = 47, y 57 en octal = 5×8 + 7 = 47.

**Trampa típica**: agrupar empezando por la **izquierda**. \`101101\` agrupado mal sería \`1011 01\` y daría un resultado erróneo; los grupos se forman siempre desde la derecha.

## Operaciones con bits
Las **operaciones lógicas** (AND, OR, XOR y NOT) vienen de la lógica de Boole, en la que solo hay dos valores: verdadero y falso. En el ordenador, verdadero es **1** y falso es **0**. Aplicadas a números, sirven para quedarse con unos bits concretos, encenderlos, apagarlos o invertirlos, y aparecen por todas partes: al calcular la dirección de red de una IP, en los permisos de Linux, en la paridad de los RAID y en el cifrado. En los lenguajes de programación se escriben \`&\` (AND), \`|\` (OR), \`^\` (XOR) y \`~\` (NOT).

## Cómo se hacen: bit a bit
Se escriben los dos números en binario, **uno encima del otro y con el mismo número de bits** (en los ejercicios, 8, rellenando con ceros a la izquierda). Después se mira **cada columna por separado** y se escribe el resultado debajo. A diferencia de una suma, aquí **no se lleva nada** a la columna siguiente: cada columna es una cuenta independiente de un bit con otro.

Esta tabla resume las tres operaciones de dos números (A y B son los dos bits de una misma columna):

| A | B | A AND B | A OR B | A XOR B |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 1 | **1** | 1 | **0** |

## AND (Y): «los dos»
AND da 1 **solo si los dos bits son 1**; en cualquier otro caso, 0. Piensa en la frase «tengo llave Y tengo la alarma desactivada»: solo entras si se cumplen las dos.

\`\`\`
    1100 1010
AND 1010 0110
  = 1000 0010
\`\`\`

Solo la primera columna y la penúltima tienen un 1 arriba y abajo, así que solo ahí sale 1.

**Para qué sirve: aplicar una máscara.** Hacer AND con un número que hace de **máscara** conserva los bits donde la máscara tiene un 1 y **apaga** (pone a 0) los bits donde tiene un 0. Así se calcula la **dirección de red** de una IP. Ejemplo: la IP 192.168.10.77 con máscara /26, cuyo último byte es 192. Los tres primeros bytes de la máscara son 255 (todo unos), así que se conservan tal cual; solo hay que operar el último:

\`\`\`
    0100 1101   (77)
AND 1100 0000   (192, la máscara)
  = 0100 0000   (64)
\`\`\`

La dirección de red es **192.168.10.64**.

## OR (O): «alguno»
OR da 1 **si al menos uno de los dos bits es 1**; solo da 0 cuando los dos son 0. Como en «aceptamos tarjeta O efectivo»: con cualquiera de las dos vale.

\`\`\`
    1010 0000
OR  0000 0101
  = 1010 0101
\`\`\`

**Para qué sirve: encender bits** sin tocar los demás. Donde el segundo número tiene un 1, el resultado tiene un 1 seguro; donde tiene un 0, se queda lo que había. Ejemplo con permisos de Linux: un fichero con permiso de solo lectura, r-- (\`100\` = 4), al que se le añade el de escritura, -w- (\`010\` = 2): \`100 OR 010 = 110\`, que es rw- (6).

## XOR (O exclusivo): «distintos»
XOR da 1 **si los dos bits son distintos** y 0 si son iguales. Es como OR, salvo en el caso de dos unos: ahí OR da 1 y XOR da **0**. Es la diferencia que más se confunde.

\`\`\`
    1100 1010
XOR 0110 0110
  = 1010 1100
\`\`\`

XOR tiene una propiedad muy útil: **si aplicas dos veces el mismo XOR, recuperas el número original**. Si haces XOR de \`1010 1100\` con la misma clave, \`0110 0110\`, vuelve a salir \`1100 1010\`. En eso se basa:
- el **cifrado** más sencillo: se hace XOR del mensaje con una clave para cifrarlo, y otra vez con la misma clave para descifrarlo;
- la **paridad** de los RAID 5 y 6: el disco de paridad guarda el XOR de los datos. Si un disco tiene \`1010\` y otro \`0110\`, la paridad es \`1100\`. Si se rompe el segundo, se recupera con XOR de lo que queda: \`1010 XOR 1100 = 0110\`.

Dos reglas más: un número XOR él mismo da 0 (todos los bits son iguales), y un número XOR 0 se queda igual.

## NOT (NO): invertir
NOT solo trabaja con **un** número: **cambia cada 0 por 1 y cada 1 por 0**.

\`\`\`
NOT 1100 1010
  = 0011 0101
\`\`\`

Un atajo para comprobarlo: en un byte, **NOT x = 255 − x**. Aquí, 1100 1010 es 202, y 255 − 202 = 53, que es justo 0011 0101.

**Para qué sirve:** la **máscara wildcard** de los routers Cisco es la máscara de red invertida. La máscara 255.255.255.0 tiene como wildcard 0.0.0.255.

## Desplazamientos
**Desplazar** es mover todos los bits de un número varias posiciones hacia un lado. Los bits que se salen por el borde se pierden, y por el otro lado entran ceros.

**A la izquierda** (\`x << n\`): cada bit pasa a una posición que vale el doble, así que desplazar **n** posiciones equivale a **multiplicar por 2ⁿ** (por 2, por 4, por 8…). Es lo mismo que pasa en decimal cuando añades un cero a la derecha y el número se multiplica por 10.
- \`5 << 1\`: 0000 0101 → 0000 1010 = **10** (5 × 2).
- \`5 << 3\`: 0000 0101 → 0010 1000 = **40** (5 × 8).

**A la derecha** (\`x >> n\`): cada bit pasa a una posición que vale la mitad, así que equivale a **dividir entre 2ⁿ quitando los decimales**, porque los bits que salen por la derecha se pierden.
- \`56 >> 2\`: 0011 1000 → 0000 1110 = **14** (56 ÷ 4).
- \`13 >> 1\`: 0000 1101 → 0000 0110 = **6** (13 ÷ 2 = 6,5, y el 0,5 se pierde).

**Trampas habituales**: confundir OR con XOR cuando los dos bits son 1 (OR da 1, XOR da 0); «llevarse una» como en la suma, cuando cada columna va por libre; y en los desplazamientos, olvidar que el resultado de \`>>\` no tiene decimales.`,
  objectives: [
    drillGoal('a-decimal', 4, 'Pasa 4 números a decimal'),
    drillGoal('desde-decimal', 4, 'Pasa 4 números de decimal a otra base'),
    drillGoal('bin-hex', 3, 'Traduce 3 veces entre binario y hexadecimal u octal'),
    drillGoal('bits', 4, 'Resuelve 4 operaciones con bits'),
  ],
  hints: [
    'Pesos en binario: 128 64 32 16 8 4 2 1.',
    'Hexadecimal: A=10, B=11, C=12, D=13, E=14, F=15.',
    'De binario a hexadecimal: grupos de 4 bits desde la derecha.',
    'AND: 1 solo si los dos son 1. OR: 1 si alguno es 1. XOR: 1 si son distintos.',
    'NOT en un byte: 255 − x. x << n multiplica por 2ⁿ; x >> n divide entre 2ⁿ sin decimales.',
  ],
  curiosity: 'El octal sobrevive sobre todo en los permisos de Linux: chmod 755 son tres cifras octales, una por cada trío rwx (3 bits).',
};

export const fAlmacenamiento = {
  id: 'f-almacenamiento',
  type: 'drill',
  title: 'Practica: KB y KiB, velocidades y RAID',
  summary: 'Unidades de almacenamiento, Mbps frente a MB/s y la capacidad de cada RAID.',
  exam: ['tai2019-S2-12', 'tai2025A-P27', 'tai2019-P61', 'tai2019-S2R4', 'tai2022-P26', 'tai2025X-P24'],
  body: `Tres cálculos que caen una y otra vez, en el test y en los supuestos prácticos: pasar entre unidades de tamaño, pasar entre bits y bytes para calcular tiempos de copia, y la capacidad de un RAID.

## Unidades de tamaño: KB frente a KiB
El **byte** es la unidad básica de tamaño: 8 bits, lo que ocupa una letra de un texto sencillo. Como los ficheros tienen miles o millones de bytes, se usan **múltiplos**, igual que con los metros se usan los kilómetros. El lío es que hay **dos familias** de múltiplos que conviven, y se distinguen por una letra.

## Las dos familias
- **KB, MB, GB, TB** (kilobyte, megabyte, gigabyte, terabyte) son las del **Sistema Internacional**, el mismo de los kilómetros y los kilogramos: cada unidad son **1000** de la anterior. Las usan los fabricantes de discos y memorias USB, y las redes.
- **KiB, MiB, GiB, TiB** (con una **i** en medio, de *binario*; se leen kibibyte, mebibyte, gibibyte, tebibyte) van de **1024** en 1024. Las usa el sistema operativo: en Linux, la «G» de \`df -h\` o de \`lvextend -L 600G\` son GiB, y Windows enseña GiB aunque escriba «GB».

¿Por qué 1024? Porque el ordenador cuenta en binario, y en binario lo cómodo son las potencias de 2: 2, 4, 8, 16, 32, 64, 128, 256, 512, **1024**. La que más se acerca a mil es 1024 = 2¹⁰, así que durante años se llamó «kilo» a 1024. Para acabar con la ambigüedad se crearon en 1998 los nombres con **i**, que siempre significan 1024.

La regla para no confundirte: **si lleva «i», 1024; si no la lleva, 1000.**

## La escalera de unidades
Piensa en las unidades como los peldaños de una escalera. Cada peldaño es un **salto**, y en cada salto se multiplica o se divide por 1000 (sin «i») o por 1024 (con «i»):

| Peldaño | Sin «i» (×1000) | Con «i» (×1024) |
|---|---|---|
| byte | 1 byte | 1 byte |
| kilo | 1 KB = 1000 bytes | 1 KiB = 1024 bytes |
| mega | 1 MB = 1000 KB | 1 MiB = 1024 KiB |
| giga | 1 GB = 1000 MB | 1 GiB = 1024 MiB |
| tera | 1 TB = 1000 GB | 1 TiB = 1024 GiB |

## Cómo convertir, paso a paso
1. **Cuenta los saltos** entre la unidad que tienes y la que te piden. De GiB a MiB hay un salto; de GiB a KiB, dos (GiB → MiB → KiB).
2. **Decide si multiplicas o divides.** Si bajas a una unidad **más pequeña**, el número sale **más grande**, así que **multiplicas**: es como pasar euros a céntimos (3 € son 300 céntimos). Si subes a una unidad **más grande**, el número sale **más pequeño**, así que **divides**.
3. **Haz una operación por salto**, con 1000 o con 1024 según la familia.

Ejemplos resueltos:
- **3 GB a MB** (sin «i», un salto hacia abajo): 3 × 1000 = **3000 MB**.
- **3 GiB a MiB** (con «i», un salto hacia abajo): 3 × 1024 = **3072 MiB**. Fíjate en que no sale lo mismo que en el ejemplo anterior.
- **5120 KiB a MiB** (con «i», un salto hacia arriba): 5120 ÷ 1024 = **5 MiB**.
- **7000 MB a GB** (sin «i», un salto hacia arriba): 7000 ÷ 1000 = **7 GB**.
- **2 GiB a KiB** (con «i», dos saltos hacia abajo): primero 2 × 1024 = 2048 MiB, y después 2048 × 1024 = **2.097.152 KiB**.
- **4.194.304 KiB a GiB** (con «i», dos saltos hacia arriba): primero 4.194.304 ÷ 1024 = 4096 MiB, y después 4096 ÷ 1024 = **4 GiB**.

Hacerlo salto a salto evita errores. Si prefieres hacerlo de una vez, dos saltos son 1000 × 1000 = **1.000.000** o 1024 × 1024 = **1.048.576**.

## Un atajo para dividir entre 1024
Dividir entre 1024 de cabeza asusta, pero en los ejercicios el número siempre es un múltiplo exacto. Conviene reconocer los primeros: 1024, 2048, 3072, **4096**, 5120, 6144, 7168, **8192**, 9216, 10.240 (de 1 a 10 veces 1024). Si te dan 6144 MiB, ya sabes que son **6 GiB**. Y si el número que te dan acaba en estas cifras, es una pista de que estás en la familia de la «i».

## Por qué un disco «encoge»
Un disco de **1 TB** que compras en la tienda tiene 1.000.000.000.000 bytes, porque el fabricante usa la familia del 1000. El sistema operativo, en cambio, cuenta con la del 1024: divide esos bytes entre 1024 tres veces (bytes → KiB → MiB → GiB) y le salen unos **931 GiB**. **No falta nada**: es la misma cantidad medida con una regla distinta. Cuanto más grande es la unidad, más se nota, porque la diferencia del 2,4 % de cada salto se va acumulando.

## Bits frente a bytes
La **velocidad** de una red se da en **bits** por segundo (**Mbps**, con b minúscula) y el **tamaño** de un fichero en **bytes** (**MB**, con B mayúscula). Como 1 byte son 8 bits:
- de Mbps a MB/s se **divide entre 8**: 100 Mbps ÷ 8 = **12,5 MB/s**;
- de MB/s a Mbps se **multiplica por 8**: una copia a 25 MB/s ocupa 200 Mbps de la red.

Para saber cuánto tarda una copia, se pasa todo a la misma unidad y se divide **tamaño entre velocidad**. Un fichero de 40 MB por una línea de 80 Mbps: la línea da 80 ÷ 8 = 10 MB/s, y 40 ÷ 10 = **4 segundos**.

## RAID
Un **RAID** junta varios discos para que funcionen como uno solo. Según el **nivel**, reparte los datos para ir más rápido, los duplica para sobrevivir a averías, o guarda **paridad**: un cálculo (un XOR de los datos) que permite reconstruir el contenido de un disco roto a partir de los que quedan. Dos palabras más que verás:
- **Striping** (en bandas): cada fichero se trocea en bloques y cada bloque va a un disco distinto, de forma que se lee de todos a la vez.
- **Paridad distribuida**: la paridad no está en un disco fijo, sino repartida entre todos. **Paridad dedicada**: hay un disco que solo guarda paridad.

| Nivel | Cómo funciona | Capacidad útil (n discos de S) | Fallos que aguanta | Mínimo de discos |
|---|---|---|---|---|
| RAID 0 | *Striping*, sin copia ni paridad | n × S | **0** | 2 |
| RAID 1 | Espejo: lo mismo en todos | S | n − 1 | 2 |
| RAID 5 | *Striping* con paridad **distribuida** | (n − 1) × S | **1** | 3 |
| RAID 6 | Como el 5, con **doble** paridad distribuida | (n − 2) × S | **2** | 4 |
| RAID 10 (1+0) | Espejos, y se hace *striping* entre ellos | n × S ÷ 2 | 1 garantizado | 4 |

Ejemplo del examen de 2019: 5 discos de 6 TB en RAID 6 → se pierden dos discos en paridad → (5 − 2) × 6 = **18 TB**.

El RAID 10 merece una explicación: los discos se emparejan en espejos, y los datos se reparten entre las parejas. Puede sobrevivir a varios fallos si caen en parejas distintas, pero si fallan **los dos discos de la misma pareja** se pierde todo. Por eso, como mínimo **garantizado**, aguanta **1** fallo.

## Los niveles antiguos: RAID 2, 3 y 4
Casi no se usan, pero el examen los ha usado como distractores:
- **RAID 3**: *striping* a nivel de byte, con **acceso síncrono** (todos los discos giran a la par y participan en cada lectura) y un **disco de paridad dedicado**.
- **RAID 4**: *striping* a nivel de **bloque**, con acceso independiente (cada disco atiende peticiones por su cuenta) y **un único disco de paridad dedicado**. Ese disco se convierte en un cuello de botella, porque cada escritura lo toca.
- **RAID 5** resuelve ese problema **repartiendo la paridad**: por eso la definición de examen de RAID 5 es «**acceso independiente con paridad distribuida**».

**Trampas habituales**: RAID 4 tiene **un** disco de paridad, no dos; RAID 6 necesita **cuatro** discos como mínimo (no tres) y aguanta **dos** fallos (no uno); RAID 10 necesita **cuatro**.`,
  objectives: [
    drillGoal('unidades', 3, 'Convierte 3 veces entre unidades'),
    drillGoal('velocidad', 3, 'Resuelve 3 cálculos de velocidad'),
    drillGoal('raid', 4, 'Calcula 4 RAID: capacidad y fallos que aguanta'),
  ],
  hints: [
    'Con «i» (KiB, MiB…) cada salto es ×1024; sin «i», ×1000.',
    'A una unidad más pequeña se multiplica; a una más grande, se divide.',
    'De Mbps a MB/s se divide entre 8.',
    'RAID 5 pierde un disco de capacidad y RAID 6, dos.',
    'RAID 10: la mitad de la capacidad; en el peor caso solo aguanta 1 fallo.',
  ],
  curiosity: 'RAID no es una copia de seguridad: si borras un fichero por error o te cifra un ransomware, el RAID replica el desastre en todos los discos al instante.',
};

export const lxCronCalc = {
  id: 'lx-cron-calc',
  type: 'drill',
  title: 'Practica: leer y escribir crontab',
  summary: 'Líneas de crontab generadas al azar, para leerlas y escribirlas sin dudar.',
  exam: ['tai2025A-P61'],
  body: `Ahora toca practicar con líneas de crontab generadas al azar, en los dos sentidos: leerlas (decir cuándo se ejecutan) y escribirlas (convertir una frase como «de lunes a viernes a las 07:30» en sus cinco campos).

## Recordatorio de los campos
Una línea de crontab tiene **5 campos de tiempo** y después la orden:

\`\`\`
┌──────── minuto        (0-59)
│ ┌────── hora          (0-23)
│ │ ┌──── día del mes   (1-31)
│ │ │ ┌── mes           (1-12)
│ │ │ │ ┌ día de semana (0-7, 0 y 7 = domingo)
30 2 * * 1-5  /usr/local/bin/copia.sh
\`\`\`

Esta se lee: a las 02:30, de lunes a viernes.

## Lo que hay que reconocer
- \`*\` → cualquiera: el campo no pone condición.
- \`*/15\` → **cada** 15. En el campo de minutos, cada 15 minutos; en el de horas, cada 15 horas.
- \`1-5\` → un rango. En el día de la semana, de lunes (1) a viernes (5).
- \`0,6\` → una lista. En el día de la semana, domingo (0) y sábado (6).

## Las trampas
- El primer campo son los **minutos**: \`0 5\` son las **05:00**, no las 00:05.
- El tercer campo es el **día del mes** y el quinto, el **día de la semana**. \`0 3 1 * *\` se ejecuta el día 1 de cada mes; \`0 3 * * 1\`, cada lunes.
- \`15 * * * *\` **no** es «cada 15 minutos»: es una vez por hora, en el minuto 15 (a las 00:15, 01:15, 02:15…). «Cada 15 minutos» es \`*/15 * * * *\`.
- El domingo puede escribirse como 0 o como 7.

En el ejercicio de escribir basta con los 5 campos; si añades la orden detrás, se ignora.`,
  objectives: [drillGoal('cron-leer', 4, 'Interpreta 4 líneas de crontab'), drillGoal('cron-escribir', 4, 'Escribe 4 programaciones')],
  hints: ['Orden: minuto, hora, día del mes, mes, día de la semana.', '«Cada N» se escribe */N.', 'De lunes a viernes: 1-5 en el quinto campo.'],
  curiosity: 'Muchas versiones de cron admiten atajos como @daily, @weekly o @reboot (al arrancar), pero en el examen se pregunta por los cinco campos.',
};

export const rdPuertosIpv6 = {
  id: 'rd-puertos-ipv6',
  type: 'drill',
  title: 'Practica: puertos e IPv6',
  summary: 'Los puertos que caen en el examen y cómo abreviar y expandir direcciones IPv6.',
  exam: ['tai2025X-P75', 'tai2025X-S2R4', 'tai2024A-S2-11', 'tai2019-S2-19', 'tai2019-P72', 'tai2022-P73', 'tai2025X-S2-18', 'tai2025A-P74'],
  body: `Dos cosas que hay que saberse de memoria y que solo se fijan practicando: los números de puerto de los servicios más comunes, y cómo se escriben las direcciones IPv6.

## Puertos que hay que saberse
Un **puerto** identifica qué servicio de un equipo recibe cada conexión. Los del 0 al 1023 son los «bien conocidos», asignados por la IANA a los servicios estándar:

| Puerto | Servicio |
|---|---|
| 20 / 21 | FTP (datos / control) |
| 22 | SSH, SFTP, SCP |
| 23 | Telnet |
| 25 / 465 / 587 | SMTP (entre servidores / SMTPS / envío de clientes) |
| 53 | DNS |
| 67 / 68 | DHCP (servidor / cliente) |
| 69 | TFTP |
| 80 | HTTP |
| 88 | Kerberos |
| 110 / 143 | POP3 / IMAP |
| 123 | NTP (hora) |
| 161 / 162 | SNMP / traps (avisos) de SNMP |
| 389 / 636 | LDAP / LDAPS |
| 443 | HTTPS |
| 445 | SMB (carpetas compartidas de Windows) |
| 514 | Syslog |
| 993 / 995 | IMAPS / POP3S |
| 1433 | SQL Server |
| 1521 | Oracle |
| 3306 | MySQL / MariaDB |
| 3389 | RDP (escritorio remoto) |
| 5432 | PostgreSQL |
| 8080 | HTTP alternativo |

Tres detalles:
- Las versiones **cifradas** suelen tener puerto propio: HTTPS 443, LDAPS 636, IMAPS 993, POP3S 995, SMTPS 465.
- **SFTP** va dentro de SSH (puerto 22) y **FTPS** es FTP sobre TLS (puertos 989 y 990 en su forma implícita). **Los dos** admiten autenticación con usuario y contraseña **y** con certificado o clave pública: en el supuesto de 2024 era falso que SFTP usara solo certificado y FTPS solo contraseña.
- En **SQL Server**, la instancia predeterminada del motor de base de datos escucha en el **TCP 1433**. El servicio auxiliar **SQL Server Browser**, que ayuda a los clientes a encontrar las instancias con nombre, usa el **UDP 1434**.

## IPv6
**IPv6** es la versión nueva del protocolo IP, creada porque las direcciones IPv4 (32 bits, unos 4300 millones) se agotaron. Una dirección IPv6 tiene **128 bits**, que se escriben como **8 grupos de 4 cifras hexadecimales** separados por dos puntos:

\`2001:0db8:0000:0000:0000:0000:0000:0001\`

Como son muy largas, se abrevian con dos reglas:
1. En cada grupo se quitan los **ceros a la izquierda**: \`0db8\` → \`db8\`, \`0000\` → \`0\`.
2. **Una sola vez** en toda la dirección, la racha más larga de grupos a cero seguidos se sustituye por **::**. Dos veces no se puede, porque no se sabría cuántos grupos de ceros van en cada hueco.

Así, la dirección de arriba queda en **2001:db8::1**.

Para **expandirla** se hace al revés: se rellenan los grupos con ceros a la izquierda hasta 4 cifras, y \`::\` vale tantos grupos \`0000\` como falten hasta llegar a 8.

## Prefijos IPv6 que se preguntan
Como en IPv4, el **prefijo** (lo que va tras la barra) dice cuántos bits iniciales son fijos. Algunos rangos tienen un uso especial:
- **::1** → *loopback*, el propio equipo (el 127.0.0.1 de IPv6).
- **fe80::/10** → de **enlace local**: cada interfaz tiene una automáticamente, y solo sirve dentro de su segmento de red (no atraviesa routers).
- **fc00::/7** (en la práctica, fd00::/8) → **locales únicas** (ULA), el equivalente a las privadas de IPv4.
- **fec0::/10** → el antiguo *site-local*, ya **obsoleto**. Aparece como distractor.
- **2000::/3** → unicast global: las direcciones públicas de Internet.
- **ff00::/8** → **multicast**, el envío a un grupo de equipos. Es la respuesta de tres preguntas distintas de examen. En IPv4 el multicast es **224.0.0.0/4** (la antigua clase D), otro distractor habitual.
- **2001:db8::/32** → reservado para documentación y ejemplos.

IPv6 **no tiene broadcast**: lo sustituye el multicast.

## La cabecera de IPv6
Cada paquete IPv6 lleva una **cabecera fija** de 40 bytes, definida en la **RFC 8200** (las RFC son los documentos que definen los estándares de Internet). Uno de sus campos es el **Hop Limit** (límite de saltos): el **número máximo de saltos** (routers) que puede atravesar el paquete antes de ser descartado. Cada router le resta 1, y si llega a 0, el paquete se elimina; así se evita que un paquete dé vueltas sin fin si hay un bucle. Es el equivalente al campo **TTL** de IPv4.`,
  objectives: [
    drillGoal('puerto-servicio', 5, 'Reconoce 5 servicios por su puerto'),
    drillGoal('servicio-puerto', 5, 'Escribe el puerto de 5 servicios'),
    drillGoal('ipv6-abreviar', 3, 'Abrevia 3 direcciones IPv6'),
    drillGoal('ipv6-expandir', 3, 'Expande 3 direcciones IPv6'),
  ],
  hints: [
    'Versiones cifradas: HTTPS 443, LDAPS 636, IMAPS 993, POP3S 995.',
    'Bases de datos: SQL Server 1433, Oracle 1521, MySQL 3306, PostgreSQL 5432.',
    'IPv6: primero quita los ceros a la izquierda de cada grupo y después usa :: una sola vez.',
    ':: vale tantos grupos 0000 como falten hasta llegar a 8.',
  ],
  curiosity: 'Los puertos del 0 al 1023 son los «bien conocidos»: en Linux, solo root puede abrir un servicio en ellos. Por eso las aplicaciones de pruebas suelen usar el 8080 en vez del 80.',
};
