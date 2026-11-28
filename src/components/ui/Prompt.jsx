import { useProgress } from '../../store/progress';
import { usuario } from '../../utils/usuario';

// La línea de terminal que encabeza las páginas («juanjo@taiplay:~$ cmd»),
// con el nombre de quien estudia o «alumno» si no lo ha dado.
export default function Prompt({ cmd, className = 'font-mono text-sm text-green-400' }) {
  const nombre = useProgress((s) => s.settings.nombre);
  return (
    <p className={className}>
      {usuario(nombre)}@taiplay:~$ {cmd}
    </p>
  );
}
