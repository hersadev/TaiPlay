// Ejercicios de HTTP: qué código devuelve el servidor en cada situación,
// qué significa un código, y qué métodos son seguros e idempotentes.

import { pick } from './random.js';

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// code, name, situaciones en las que se devuelve y la explicación.
export const CODIGOS = [
  { code: 200, name: 'OK', when: ['Un GET de una solicitud que existe', 'Un PUT que ha actualizado bien el recurso y devuelve su nuevo contenido'], why: 'Todo ha ido bien y la respuesta lleva contenido.' },
  { code: 201, name: 'Created', when: ['Un POST que da de alta un alumno nuevo en la API REST', 'Se crea un recurso nuevo y la respuesta lleva su dirección en la cabecera Location'], why: 'Se ha **creado** un recurso; lo normal es indicar dónde en la cabecera **Location**.' },
  { code: 204, name: 'No Content', when: ['Un DELETE que ha borrado el recurso y no devuelve nada', 'La petición ha ido bien pero no hay cuerpo que devolver'], why: 'Ha ido bien, pero la respuesta va **sin cuerpo** (típico de DELETE).' },
  { code: 301, name: 'Moved Permanently', when: ['La web redirige para siempre de http:// a https://', 'El recurso se ha trasladado de forma permanente a otra URL'], why: 'Redirección **permanente**: la nueva dirección va en **Location** y los buscadores la actualizan. La temporal es 302 (o 307).' },
  { code: 304, name: 'Not Modified', when: ['El navegador manda If-None-Match con el ETag que tenía y el recurso no ha cambiado', 'La copia en caché del cliente sigue valiendo'], why: 'El recurso **no ha cambiado** desde la versión que tiene el cliente (petición condicional con ETag o fecha): se usa la caché y no se envía el cuerpo.' },
  { code: 400, name: 'Bad Request', when: ['El JSON enviado está mal formado', 'Faltan campos obligatorios en el cuerpo de la petición'], why: 'La petición está **mal hecha** (sintaxis o datos no válidos): es culpa del cliente.' },
  { code: 401, name: 'Unauthorized', when: ['Se llama a la API sin la cabecera Authorization', 'El token JWT ha caducado'], why: 'Falta **autenticación** (o no es válida): no sabemos quién eres. El servidor indica cómo autenticarse en **WWW-Authenticate**.' },
  { code: 403, name: 'Forbidden', when: ['Un usuario identificado correctamente intenta borrar algo para lo que no tiene permiso', 'El usuario no tiene autorización para obtener esa información'], why: 'Sabemos quién eres, pero **no tienes permiso** (autorización). Volver a identificarse no lo arregla.' },
  { code: 404, name: 'Not Found', when: ['Se pide /v1/solicitudes/999 y esa solicitud no existe', 'La URL no corresponde a ningún recurso'], why: 'El recurso **no existe** (o el servidor no quiere decir que existe).' },
  { code: 405, name: 'Method Not Allowed', when: ['Se manda un DELETE a una URL que solo admite GET y POST', 'El recurso existe pero no admite ese método'], why: 'El recurso existe, pero **no admite ese método**; la cabecera **Allow** dice cuáles sí.' },
  { code: 409, name: 'Conflict', when: ['Se intenta dar de alta un registro que ya existe', 'La petición choca con el estado actual del recurso'], why: 'La petición **entra en conflicto** con el estado del recurso (un duplicado, una versión desfasada…).' },
  { code: 415, name: 'Unsupported Media Type', when: ['Se manda un cuerpo sin «Content-Type: application/json» a una API que solo acepta JSON', 'El formato del cuerpo no es el que admite el servidor'], why: 'El **tipo de contenido** del cuerpo (Content-Type) no lo admite el servidor.' },
  { code: 429, name: 'Too Many Requests', when: ['Se ha superado el límite de peticiones por minuto (rate limiting)', 'Un cliente hace demasiadas peticiones en poco tiempo'], why: '**Demasiadas peticiones**: es el código del *rate limiting*. Suele venir con **Retry-After**.' },
  { code: 500, name: 'Internal Server Error', when: ['El servidor lanza una excepción no controlada', 'Falla el código del servidor al procesar una petición correcta'], why: 'Error **interno del servidor**, genérico: el cliente no ha hecho nada mal.' },
  { code: 502, name: 'Bad Gateway', when: ['El proxy inverso no obtiene una respuesta válida del servidor de aplicaciones', 'Una pasarela recibe una respuesta inválida del servidor de detrás'], why: 'Un **intermediario** (proxy, pasarela) ha recibido una respuesta no válida del servidor de detrás.' },
  { code: 503, name: 'Service Unavailable', when: ['El servicio está en mantenimiento', 'El servidor está sobrecargado y no puede atender por ahora'], why: 'El servicio **no está disponible** de momento (mantenimiento o sobrecarga). Puede indicar cuándo volver con **Retry-After**.' },
];

const CLASES = { 1: 'informativa', 2: 'éxito', 3: 'redirección', 4: 'error del cliente', 5: 'error del servidor' };

export const METODOS = [
  { m: 'GET', safe: true, idem: true, why: 'Solo **lee**: no cambia nada en el servidor (seguro) y repetirlo da lo mismo (idempotente).' },
  { m: 'HEAD', safe: true, idem: true, why: 'Como GET pero sin cuerpo: solo las cabeceras. Seguro e idempotente.' },
  { m: 'OPTIONS', safe: true, idem: true, why: 'Pregunta qué métodos admite el recurso (y es la «petición previa» de CORS). Seguro e idempotente.' },
  { m: 'PUT', safe: false, idem: true, why: 'Sustituye el recurso entero por el que envías: **cambia** el servidor (no es seguro), pero hacerlo dos veces deja lo mismo que una (**idempotente**).' },
  { m: 'DELETE', safe: false, idem: true, why: 'Borra: cambia el servidor (no es seguro), pero borrar dos veces deja el mismo resultado que una (**idempotente**), aunque la segunda responda 404.' },
  { m: 'POST', safe: false, idem: false, why: 'Crea o procesa: cada POST puede crear un recurso nuevo, así que **ni es seguro ni idempotente**.' },
  { m: 'PATCH', safe: false, idem: false, why: 'Modifica una parte del recurso. **No se garantiza** que sea idempotente (por ejemplo, «suma 1 al contador»), y desde luego no es seguro.' },
];
const CATS = ['Seguro e idempotente', 'Idempotente pero no seguro', 'Ni seguro ni idempotente'];
const catOf = (x) => (x.safe ? CATS[0] : x.idem ? CATS[1] : CATS[2]);

export const HTTP_KINDS = {
  'http-codigo': {
    label: 'situación → código',
    make(rng) {
      const c = pick(rng, CODIGOS);
      return {
        prompt: `¿Qué código de estado HTTP devuelve el servidor?\n\n**${pick(rng, c.when)}**.`,
        fields: [{ key: 'code', label: 'Código', type: 'int', answer: String(c.code), placeholder: '200' }],
        explain: `**${c.code} ${c.name}**: ${c.why} Los ${String(c.code)[0]}xx son de ${CLASES[String(c.code)[0]]}.`,
      };
    },
  },
  'http-significado': {
    label: 'código → significado',
    make(rng) {
      const c = pick(rng, CODIGOS);
      const others = shuffle(CODIGOS.filter((x) => x.code !== c.code), rng).slice(0, 3);
      const choices = shuffle([c, ...others], rng).map((x) => `${x.code} ${x.name}`);
      return {
        prompt: `Una aplicación recibe esta situación: **${pick(rng, c.when)}**. ¿Qué respuesta le corresponde?`,
        choices,
        fields: [{ key: 'code', label: 'Respuesta', type: 'choice', answer: `${c.code} ${c.name}` }],
        explain: `**${c.code} ${c.name}**: ${c.why}`,
      };
    },
  },
  'http-metodo': {
    label: 'métodos',
    make(rng) {
      const x = pick(rng, METODOS);
      return {
        prompt: `¿Cómo es el método **${x.m}**? Un método es **seguro** si no cambia nada en el servidor, e **idempotente** si repetirlo varias veces deja el mismo resultado que hacerlo una.`,
        choices: CATS,
        fields: [{ key: 'cat', label: 'Respuesta', type: 'choice', answer: catOf(x) }],
        explain: `${x.m}: ${x.why} Todo método seguro es también idempotente.`,
      };
    },
  },
};
