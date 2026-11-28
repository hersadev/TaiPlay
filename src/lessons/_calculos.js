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
  body: `Aquí no hay que memorizar nada: hay que **soltar la mano** con los cambios de base. Cada ejercicio se genera al azar y, si fallas, ves el cálculo paso a paso. Antes de empezar, repasa los cuatro procedimientos.

## Qué es una base
La **base** de un sistema de numeración es el número de símbolos que usa: el decimal usa 10 (del 0 al 9), el **binario** 2 (0 y 1), el **octal** 8 (del 0 al 7) y el **hexadecimal** 16 (del 0 al 9 y de la A a la F, donde A = 10, B = 11, C = 12, D = 13, E = 14 y F = 15). En todos ellos, cada posición vale la base elevada a su lugar, contando desde 0 por la derecha.

## De cualquier base a decimal
Se multiplica cada cifra por el peso de su posición y se suman los resultados:
- Binario \`1011\`: los pesos son 8, 4, 2 y 1 → 1×8 + 0×4 + 1×2 + 1×1 = **11**.
- Octal \`17\`: los pesos son 8 y 1 → 1×8 + 7×1 = **15**.
- Hexadecimal \`2C\`: los pesos son 16 y 1, y C vale 12 → 2×16 + 12 = **44**.

## De decimal a otra base
Se divide el número entre la base, se apunta el resto, y se vuelve a dividir el cociente, hasta que el cociente sea 0. El resultado son **los restos leídos de abajo arriba**.

Ejemplo, 44 a hexadecimal: 44 ÷ 16 = 2 y sobran 12 (que se escribe C); 2 ÷ 16 = 0 y sobran 2. Leídos de abajo arriba: **2C**.

Para pasar a binario se hace lo mismo dividiendo entre 2, aunque suele ser más rápido ir restando potencias de 2: 44 = 32 + 8 + 4 → \`101100\`.

## El atajo entre binario, hexadecimal y octal
Como **una cifra hexadecimal son exactamente 4 bits** y **una cifra octal son 3 bits**, no hace falta pasar por decimal. Se agrupan los bits desde la derecha (rellenando con ceros a la izquierda si falta alguno) y se traduce cada grupo por separado:
- \`1100 0011 1101\` → C, 3, D → **C3D** en hexadecimal.
- \`010 001 111\` → 2, 1, 7 → **217** en octal.

Y al revés: cada cifra hexadecimal se convierte en sus 4 bits (\`A\` → \`1010\`).

## Operaciones con bits
Las operaciones lógicas trabajan **bit a bit**: se colocan los dos números uno encima del otro y se compara cada columna por separado.

| Operación | Da 1 cuando… | Para qué se usa |
|---|---|---|
| AND (Y) | los dos bits son 1 | Aplicar una máscara: así se calcula la dirección de red de una IP |
| OR (O) | alguno de los dos es 1 | Encender bits concretos |
| XOR (O exclusivo) | los dos bits son distintos | Cambiar bits, comparar, cifrado |
| NOT (NO) | el bit era 0 | Invertir todos los bits (la «máscara wildcard» de los routers) |

Ejemplo de AND: \`1000 0011 AND 0011 0011 = 0000 0011\`, porque solo en las dos últimas columnas hay un 1 arriba y abajo.

**Desplazamientos**: mover los bits **n posiciones a la izquierda** (\`x << n\`) equivale a **multiplicar por 2ⁿ**, porque cada bit pasa a una posición que vale el doble. Moverlos **a la derecha** (\`x >> n\`) equivale a **dividir entre 2ⁿ** quitando los decimales: \`56 >> 2\` es 56 ÷ 4 = 14.`,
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
    'AND: 1 solo si los dos son 1. XOR: 1 si son distintos.',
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

## KB frente a KiB
Hay dos formas de contar los múltiplos del byte, y conviven:
- **KB, MB, GB, TB** son las del **Sistema Internacional**: cada una son **1000** de la anterior (1 KB = 1000 bytes). Las usan los fabricantes de discos y las redes.
- **KiB, MiB, GiB, TiB** (con una **i** en medio, de *binario*; se leen kibibyte, mebibyte…) van de **1024** en 1024, porque 1024 = 2¹⁰ es la potencia de 2 más cercana a mil. Las usa el sistema operativo: en Linux, la «G» de \`df -h\` o de \`lvextend -L 600G\` son GiB.

Para convertir, cuenta los saltos entre unidades y multiplica (si vas a una unidad más pequeña) o divide (si vas a una mayor) por 1000 o por 1024 en cada salto. De GiB a MiB hay un salto: 9 GiB = 9 × 1024 = 9216 MiB.

Esta diferencia explica por qué un disco de 1 TB (10¹² bytes) aparece en el sistema como unos **931 GiB**: no falta nada, es la misma cantidad medida en otra unidad.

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
    'Con «i» (KiB, MiB…) se multiplica por 1024; sin «i», por 1000.',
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
