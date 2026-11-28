// El nombre con el que se presenta quien estudia en los avisos de estilo
// terminal («juanjo@taiplay:~$»). Se guarda tal cual lo escribe (máximo
// MAX_NOMBRE caracteres) y se convierte en un usuario de Unix al mostrarlo:
// sin tildes, en minúsculas y solo con letras, cifras, «.», «_» y «-».
export const MAX_NOMBRE = 24;
export const USUARIO_POR_DEFECTO = 'alumno';

export const limpiarNombre = (texto) => String(texto ?? '').slice(0, MAX_NOMBRE);

export function usuario(nombre) {
  const u = String(nombre ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/^[.-]+|[.-]+$/g, '');
  return u || USUARIO_POR_DEFECTO;
}
