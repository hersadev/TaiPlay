// Acceso con código, sin React para poder probarlo desde Node. Los códigos
// válidos no están en la app: los comprueba el servidor (servidor/taiplay.gs)
// contra su hoja de cálculo, que es privada.

// Da igual cómo lo escriba la persona: «tai-abcd-efgh», «TAI ABCD EFGH»…
export const normalizar = (codigo) => String(codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export const esCodigo = (codigo) => /^TAI[A-Z0-9]{8}$/.test(normalizar(codigo));

// «tai abcd efgh» → «TAI-ABCD-EFGH».
export function formatear(codigo) {
  const n = normalizar(codigo);
  return `${n.slice(0, 3)}-${n.slice(3, 7)}-${n.slice(7)}`;
}

// «Android (móvil)», «macOS (ordenador)»… a partir del user agent. Basta para
// distinguir dispositivos en el aviso; no identifica a nadie.
export function describirDispositivo(ua = '') {
  const so =
    [
      [/iPhone|iPad|iPod/, 'iOS'],
      [/Android/, 'Android'],
      [/Mac OS X|Macintosh/, 'macOS'],
      [/Windows/, 'Windows'],
      [/CrOS/, 'ChromeOS'],
      [/Linux/, 'Linux'],
    ].find(([re]) => re.test(ua))?.[1] ?? 'sistema desconocido';
  const tipo = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /Mobi|iPhone|iPod/.test(ua) ? 'móvil' : 'ordenador';
  return `${so} (${tipo})`;
}

// Una petición al servidor. Va como texto plano para que el navegador no
// haga la consulta previa de CORS, que Apps Script no contesta. Devuelve la
// respuesta ({ ok, … }) o lanza un Error si no hay red o la respuesta no es
// JSON.
export async function pedir(url, cuerpo, fetchImpl = fetch) {
  const res = await fetchImpl(url, { method: 'POST', body: JSON.stringify(cuerpo) });
  if (!res.ok) throw new Error(`El servidor ha respondido ${res.status}`);
  return res.json();
}
