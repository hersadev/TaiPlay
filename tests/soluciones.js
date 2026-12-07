// Soluciones de referencia de las prácticas: lo que el alumno acabaría
// escribiendo en cada una. Las usan los tests (tests/lessons.test.js y
// tests/web.test.js), contra los motores en Node, y la prueba en Chrome
// (scripts/e2e.mjs), que las teclea en la interfaz de verdad.
//
// Las que dependen de lo que pase en la máquina (un ID de contenedor al
// azar, un token, un hash) son funciones asíncronas que reciben run(orden),
// que ejecuta la orden y promete su salida. Las órdenes que lanzan para
// mirar cuentan también como parte de la solución.

// Lecciones de terminal: si alguna deja de completar sus objetivos (o
// alguno se cumple sin hacer nada), algo se ha roto en el motor o en los
// validadores.
export const TERMINAL = {
  'lx-terminal': ['whoami', 'pwd', 'ls'],
  'lx-navegar': ['cd documentos', 'cd /var/log', 'cd', 'ls -a'],
  'lx-crear': ['mkdir -p proyecto/web/css', 'touch proyecto/web/index.html', 'rm basura.txt', 'rmdir vacia'],
  'lx-leer': ['cat LEEME.txt', 'head -n 5 app.log', 'tail -n 3 app.log', 'tail -f app.log'],
  'lx-copiar': ['cp config.txt copia_seguridad/', 'mv borrador.txt informe.txt', 'echo "uno" > diario.txt', 'echo "dos" >> diario.txt'],
  'lx-buscar': ['grep ERROR app.log', 'grep ERROR app.log | wc -l', 'grep ERROR app.log > errores.txt', 'find /etc -name "*.conf"'],
  'lx-permisos': ['ls -l', 'chmod +x backup.sh', './backup.sh', 'chmod 600 claves.txt', 'sudo touch /etc/taiplay.conf'],
  'lx-sistema': ['uname -r', 'hostname -f', 'sudo systemctl enable nginx', 'sudo systemctl start nginx', 'ss -ltn', 'ip route get 10.30.20.30', 'tar -czf config_backup.tar.gz /srv/app/config/'],
  'dk-imagenes': ['docker images', 'docker pull hello-world', 'docker pull nginx', 'docker images'],
  'dk-primer': ['docker run hello-world', 'docker ps -a', 'docker run -it ubuntu bash', 'ls', 'exit'],
  'dk-servicios': ['docker run -d --name web -p 8080:80 nginx', 'docker ps', 'docker logs web'],
  'dk-parar': async (run) => {
    // El contenedor de pruebas tiene un ID y un nombre al azar.
    const fila = (await run('docker ps -a')).split('\n').find((l) => /^[0-9a-f]{12} /.test(l) && !/ web$/.test(l));
    const id = fila.slice(0, 4);
    return [`docker kill ${id}`, 'docker stop web', `docker rm web ${id}`, 'docker rmi nginx'];
  },
  'sg-selinux': [
    'getenforce',
    'sudo systemctl start nginx',
    'sudo sealert -a /var/log/audit/audit.log',
    'sudo restorecon -Rv /var/www/html',
    'sudo systemctl start nginx',
    'firewall-cmd --zone=public --list-services',
    `sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="172.19.50.0/27" port port="3306" protocol="tcp" accept'`,
    'sudo firewall-cmd --reload',
    'sudo auditctl -w /etc/passwd -p wa -k cuentas',
    'sudo ausearch -k cuentas',
  ],
  'sg-bastionado': [
    'find /srv -perm -o+w',
    'sudo chmod o-w config/db.conf public/subir.php',
    'sudo chmod 600 config/db.conf',
    'chmod 600 ~/.ssh/id_rsa',
    'sudo chown -R nginx:nginx /srv/app/public',
  ],
  'sg-hashes': ['sha256sum microclaudia.zip', 'sha256sum -c SHA256SUMS', 'rm pilar.zip', 'echo hola | sha256sum', 'echo Hola | sha256sum', 'md5sum microclaudia.zip'],
  'sg-firewall': [
    'firewall-cmd --list-all',
    'sudo firewall-cmd --permanent --remove-service=telnet',
    'sudo firewall-cmd --permanent --add-service=https',
    'sudo firewall-cmd --permanent --add-service=http',
    'sudo firewall-cmd --reload',
    'nc -vz 10.30.20.30 3306',
    'sudo sysctl -w net.ipv4.conf.all.rp_filter=1',
  ],
  'lx-procesos': [
    'sudo systemctl start becas',
    'journalctl -u becas',
    'ss -ltnp',
    'kill 2211',
    'sudo systemctl start becas',
    'systemctl status becas',
    'ps aux --sort=-%cpu',
    'kill 2245',
  ],
  'lx-red': ['ping -c 3 172.19.50.1', 'ping -c 3 db01', 'traceroute 10.30.16.45', 'ss -ltn', 'sudo firewall-cmd --permanent --add-port=8443/tcp', 'sudo firewall-cmd --reload'],
  'lx-disco': ['df -h', 'du -sh /var/log/*', 'sudo truncate -s 0 /var/log/becas/debug.log', 'sudo mount /dev/sda8 /srv/profesores', 'sudo fsck -y /dev/sda8', 'sudo mount -a'],
  'lx-lvm': ['df -h /contenido', 'sudo vgs', 'sudo lvextend -L 600G /dev/vg_datos/lv_contenido', 'df -h /contenido', 'sudo xfs_growfs /contenido', 'df -h /contenido'],
  'lx-paquetes': ['dnf list installed rsync', 'sudo dnf install rsync', 'sudo dnf install -y rsync', 'echo "30 2 * * * /home/alumno/backup.sh" | crontab -', 'crontab -l'],
  'dk-build': [
    'cat Dockerfile',
    'docker build -t becas-web:1.0 .',
    'docker history becas-web:1.0',
    'docker run -d --name becas -p 8080:80 becas-web:1.0',
    'curl localhost:8080',
    'docker build -f Dockerfile.roto -t roto .',
  ],
  'dk-compose': [
    'docker compose up -d',
    'docker compose ps -a',
    'docker compose logs db',
    'echo "    environment:" >> compose.yaml',
    'echo "      MYSQL_ROOT_PASSWORD: Tai2026" >> compose.yaml',
    'docker compose up -d',
    'curl localhost:8080',
    'docker compose down',
  ],
  'git-primeros-pasos': ['git config --global user.name "Ana Ruiz"', 'git config --global user.email ana@taiplay.es', 'git init', 'git status', 'git add .', 'git commit -m "Primera versión"', 'git log'],
  'git-cambios': ['git diff', 'git restore estilo.css', 'echo "*.log" > .gitignore', 'git status', 'git add index.html .gitignore', 'git commit -m "Añade el plazo e ignora los logs"', 'git show'],
  'git-ramas': [
    'git switch -c formulario',
    'echo "<form></form>" > formulario.html',
    'git add formulario.html',
    'git commit -m "Añade el formulario"',
    'git switch main',
    'git merge formulario',
    'git merge accesibilidad',
    'git log --oneline --graph --all',
    'git branch -d formulario',
  ],
  'git-conflictos': [
    'git merge plazos',
    'git status',
    'echo "<h1>Becas de estudio</h1>" > index.html',
    'echo "<p>Plazo: hasta el 30 de junio</p>" >> index.html',
    'echo "<p>Requisitos: estar matriculado este curso</p>" >> index.html',
    'echo "<p>Contacto: ayudas@taiplay.es</p>" >> index.html',
    'git add index.html',
    'git commit',
  ],
  'git-rebase': ['git switch buscador', 'git rebase main', 'git log --oneline --graph --all', 'git switch main', 'git merge buscador', 'git cherry-pick experimentos~1'],
  'git-deshacer': ['git stash', 'git reset HEAD~1', 'git revert HEAD', 'git stash pop', 'git reflog'],
  'git-remoto': [
    'cd ~',
    'git clone https://git.taiplay.es/intranet.git',
    'cd ~/becas',
    'git remote -v',
    'git fetch',
    'echo "<p>Plazo: hasta el 30 de junio</p>" >> index.html',
    'git commit -am "Añade el plazo"',
    'git push',
    'git pull',
    'git push',
    'git switch -c correccion-plazos',
    'git push -u origin correccion-plazos',
  ],
  'git-interior': async (run) => {
    const tree = /^tree ([0-9a-f]{40})$/m.exec(await run('git cat-file -p HEAD'))[1];
    return ['cat .git/HEAD', 'ls .git/refs/heads', 'cat .git/refs/heads/main', 'git cat-file -p HEAD', `git cat-file -p ${tree}`, 'git cat-file -t HEAD', 'git ls-files'];
  },
  'sw-http': [
    'curl https://api.becas.example/v1/solicitudes/2',
    'curl -i https://api.becas.example/v1/solicitudes/2',
    'curl -i https://api.becas.example/v1/solicitudes/99',
    'curl -I http://api.becas.example/v1/solicitudes',
    'curl -L http://api.becas.example/v1/solicitudes',
    'curl -i https://api.becas.example/v1/informes',
    'curl -v https://api.becas.example/v1/solicitudes/1',
  ],
  'sw-rest': async (run) => {
    const API = 'https://api.becas.example';
    const token = async (u) => JSON.parse(await run(`curl -s -u ${u} -X POST ${API}/v1/token`)).access_token;
    const gestor = await token('gestor:Becas2026');
    const consulta = await token('consulta:consulta');
    const alta = `'{"dni":"44556677C","nombre":"Marta Ruiz","beca":"general"}'`;
    return [
      `curl -X POST ${API}/v1/solicitudes --json ${alta}`,
      `curl -u gestor:Becas2026 -X POST ${API}/v1/token`,
      `curl -X POST ${API}/v1/solicitudes -H "Authorization: Bearer ${gestor}" -H "Content-Type: application/json" -d ${alta}`,
      `curl -X PATCH ${API}/v1/solicitudes/4 -H "Authorization: Bearer ${gestor}" --json '{"estado":"CONCEDIDA"}'`,
      `curl -i -X DELETE ${API}/v1/solicitudes/4 -H "Authorization: Bearer ${gestor}"`,
      `curl -i -X DELETE ${API}/v1/solicitudes`,
      `curl -X DELETE ${API}/v1/solicitudes/1 -H "Authorization: Bearer ${consulta}"`,
    ];
  },
  'sw-cabeceras': async (run) => {
    const API = 'https://api.becas.example';
    const etag = /^etag: (.*)$/m.exec(await run(`curl -i ${API}/v1/solicitudes`))[1];
    return [
      `curl -i ${API}/v1/solicitudes`,
      `curl -i ${API}/v1/solicitudes -H 'If-None-Match: ${etag}'`,
      `curl -i -u consulta:consulta -X POST ${API}/v1/token`,
      `curl -i -X OPTIONS ${API}/v1/solicitudes -H "Origin: https://www.becas.example" -H "Access-Control-Request-Method: POST"`,
      `curl -i -X OPTIONS ${API}/v1/solicitudes -H "Origin: https://malo.example"`,
      ...Array(4).fill(`curl -i ${API}/v1/estadisticas`),
      `curl -o openapi.yaml ${API}/v1/openapi.yaml`,
    ];
  },
  'sw-soap': [
    'curl https://soap.notifica.example/ws?wsdl',
    'curl -s https://soap.notifica.example/ws?wsdl | grep operation',
    'cat peticion.xml',
    'curl -H "Content-Type: application/soap+xml" -d @peticion.xml https://soap.notifica.example/ws',
    'curl -H "Content-Type: application/soap+xml" -d @sin-seguridad.xml https://soap.notifica.example/ws',
  ],
  'sw-tls': [
    'curl -v https://api.becas.example/',
    'openssl s_client -connect api.becas.example:443',
    'openssl s_client -connect api.becas.example:443 | openssl x509 -noout -issuer -dates',
    'curl https://antiguo.becas.example/',
    'openssl x509 -in antiguo.pem -noout -dates',
    'curl --tls-max 1.1 https://api.becas.example/',
  ],
  'jk-maven': [
    'cd becas-api',
    'mvn -v',
    'mvn test',
    "sed -i 's#// @Id#@Id#' src/main/java/es/taiplay/becas/Alumno.java",
    'mvn test',
    "sed -i 's#<version>1.0.0</version>#<version>1.1.0</version>#' pom.xml",
    'mvn package',
    'java -jar target/becas-api-1.1.0.jar',
    'curl localhost:8080/alumnos',
  ],
  'jk-dotnet': [
    'dotnet --version',
    'cd Becas.Api',
    'dotnet build',
    'dotnet add package Microsoft.EntityFrameworkCore',
    'dotnet build',
    'dotnet package add Microsoft.EntityFrameworkCore.InMemory',
    'dotnet build',
    'dotnet run',
    'curl localhost:5080/alumnos',
    'dotnet publish -c Release',
  ],
  'sw-dns': ['dig api.becas.example', 'dig api.becas.example AAAA', 'dig becas.example MX', 'dig becas.example SOA', 'dig becas.example NS', 'dig becas.example TXT', 'dig portal.becas.example'],
  'rd-monitor': ['sudo dnf install -y nmap tcpdump', 'nmap db01', 'nmap -sV -p 3306 db01', 'nc -v 10.0.4.22 422', 'sudo tcpdump -i eth1 -c 20 -w fichero.out', 'tcpdump -n -r fichero.out port 443'],
  'rd-snmp': [
    'cat LEEME.txt',
    'snmpget -v 2c -c tai-lectura sw-planta1 sysName.0',
    'snmpwalk -v 2c -c tai-lectura sw-planta1 system',
    'snmpbulkwalk -v 2c -c tai-lectura sw-planta1 ifInErrors',
    'snmpget -v 2c -c tai-lectura sw-planta1 ifDescr.3',
    'echo GigabitEthernet1/0/3 > incidencia.txt',
    'snmpget -v 3 -u monitor -l authPriv -a SHA -A Vigila-Red-2026 -x AES -X Cifra-Red-2026 rt-core sysUpTime.0',
    'nagios -v /usr/local/nagios/etc/nagios.cfg',
    "sudo sed -i 's/profesores-web/profesores/' /usr/local/nagios/etc/objects/profesores.cfg",
    'nagios -v /usr/local/nagios/etc/nagios.cfg',
    'sudo systemctl restart nagios',
  ],
  'dk-exec': [
    'docker exec web ls /usr/share/nginx/html',
    'docker exec -it web bash',
    'echo "<h1>Hola TAI</h1>" > /usr/share/nginx/html/index.html',
    'exit',
  ],
};

export const SQL = {
  'sql-select': ['SELECT * FROM ALUMNO;', 'SELECT nombre, email FROM ALUMNO;', 'SELECT nombre FROM ALUMNO WHERE email IS NULL;'],
  'sql-filtros': [
    "SELECT * FROM MATRICULA WHERE estado = 'ACTIVA';",
    "SELECT nombre FROM ALUMNO WHERE fecha_nacimiento LIKE '2008%';",
    "SELECT * FROM CENTRO_EDUCATIVO WHERE provincia IN ('Madrid', 'Valencia');",
    'SELECT nombre, fecha_nacimiento FROM ALUMNO ORDER BY fecha_nacimiento DESC;',
  ],
  'sql-modificar': [
    "INSERT INTO CuerpoBecado (Codigo, Denominacion) VALUES ('TAI', 'Técnico Auxiliar de Informática');",
    'UPDATE SolicitudBeca SET IdEstado = 3 WHERE IdSolicitudBeca = 3;',
    "DELETE FROM FicheroAdjunto WHERE Denominacion = 'foto.png';",
    "DELETE FROM Interesado WHERE DocumentoIdentidad = '00000000T';",
  ],
  'sql-crear': [
    'CREATE TABLE Subsanacion (IdSubsanacion BIGINT PRIMARY KEY, IdSolicitudBeca BIGINT REFERENCES SolicitudBeca(IdSolicitudBeca), TextoFundamento VARCHAR(2000));',
    "INSERT INTO Subsanacion VALUES (1, 3, 'Falta el empadronamiento');",
    'CREATE UNIQUE INDEX idx_email ON Interesado (Email);',
  ],
  'sql-join': [
    'SELECT ALUMNO.nombre FROM ALUMNO INNER JOIN MATRICULA ON ALUMNO.id_alumno = MATRICULA.id_alumno;',
    'SELECT a.nombre, p.nombre FROM ALUMNO a JOIN MATRICULA m ON a.id_alumno = m.id_alumno JOIN PROGRAMA_FORMATIVO p ON p.id_programa = m.id_programa;',
    'SELECT a.nombre FROM ALUMNO a LEFT JOIN MATRICULA m ON a.id_alumno = m.id_alumno WHERE m.id_matricula IS NULL;',
  ],
  'sql-agrupar': [
    'SELECT COUNT(*) FROM ALUMNO;',
    'SELECT id_programa, COUNT(*) FROM MATRICULA GROUP BY id_programa;',
    "SELECT id_programa, COUNT(*) FROM MATRICULA WHERE estado = 'ACTIVA' GROUP BY id_programa HAVING COUNT(*) > 1;",
    'SELECT AVG(valor) FROM INDICADOR;',
  ],
  'sql-subconsultas': [
    "SELECT * FROM FicheroAdjunto WHERE Denominacion NOT LIKE '%.pdf' AND IdSolicitudBeca = (SELECT IdSolicitudBeca FROM SolicitudBeca WHERE AñoConvocatoria = 2024 AND IdInteresado = (SELECT IdInteresado FROM Interesado WHERE DocumentoIdentidad = '00000000T'));",
    'SELECT Nombre FROM Interesado WHERE IdInteresado IN (SELECT IdInteresado FROM SolicitudBeca WHERE IdEstado = 3);',
    'SELECT Nombre FROM Interesado WHERE IdInteresado NOT IN (SELECT IdInteresado FROM SolicitudBeca);',
  ],
  'sql-transacciones': [
    'BEGIN;',
    'DELETE FROM FicheroAdjunto;',
    'ROLLBACK;',
    "CREATE TRIGGER validar_cambio BEFORE UPDATE ON SolicitudBeca FOR EACH ROW WHEN NEW.AñoConvocatoria < 2020 BEGIN SELECT RAISE(ABORT, 'Año de convocatoria no válido'); END;",
    'UPDATE SolicitudBeca SET AñoConvocatoria = 2010 WHERE IdSolicitudBeca = 1;',
  ],
};

// La práctica OLAP: roll-up, drill-down, slice, dice y pivot, escritos de
// formas distintas a las consultas de referencia (USING, alias, orden).
SQL['ia-olap'] = [
  'SELECT anio, SUM(solicitudes) AS total FROM HECHOS_SOLICITUD JOIN DIM_TIEMPO USING (id_tiempo) GROUP BY anio;',
  'SELECT anio, trimestre, SUM(solicitudes) FROM HECHOS_SOLICITUD JOIN DIM_TIEMPO USING (id_tiempo) GROUP BY anio, trimestre ORDER BY anio, trimestre;',
  'SELECT comunidad, SUM(solicitudes) FROM HECHOS_SOLICITUD JOIN DIM_TIEMPO USING (id_tiempo) JOIN DIM_TERRITORIO USING (id_territorio) WHERE anio = 2025 GROUP BY comunidad;',
  "SELECT provincia, SUM(importe) FROM HECHOS_SOLICITUD JOIN DIM_TIEMPO USING (id_tiempo) JOIN DIM_TERRITORIO USING (id_territorio) JOIN DIM_BECA USING (id_beca) WHERE anio = 2025 AND comunidad = 'Andalucía' AND tipo IN ('Movilidad', 'Excelencia') GROUP BY provincia;",
  'SELECT comunidad, SUM(CASE WHEN anio = 2024 THEN solicitudes ELSE 0 END) AS "2024", SUM(CASE WHEN anio = 2025 THEN solicitudes ELSE 0 END) AS "2025" FROM HECHOS_SOLICITUD JOIN DIM_TIEMPO USING (id_tiempo) JOIN DIM_TERRITORIO USING (id_territorio) GROUP BY comunidad;',
];

export const IOS = {
  'rd-ios-vlan': ['en', 'conf t', 'vlan 10', 'name ALUMNOS', 'vlan 20', 'name PROFESORES', 'int gi1/0/5', 'sw mo acc', 'sw acc vl 10', 'int range gi1/0/11 - 12', 'switchport mode access', 'switchport access vlan 20', 'do sh vlan br'],
  'rd-ios-svi': [
    'enable',
    'configure terminal',
    'ip routing',
    'interface vlan 10',
    'ip address 10.30.16.1 255.255.255.128',
    'ip helper-address 10.30.20.5',
    'no shutdown',
    'interface gi1/0/24',
    'switchport mode trunk',
    'switchport trunk allowed vlan 10,20',
    'interface gi1/0/1',
    'switchport port-security',
    'switchport port-security mac-address sticky',
    'end',
    'copy running-config startup-config',
  ],
};

// En PowerShell también hay líneas que deben fallar (para ver el error):
// se marcan con «!» delante.
export const POWERSHELL = {
  'win-basico': ['Get-Location', 'ls', 'New-Item -Path Informes -ItemType Directory', 'New-Item -Path Informes\\notas.txt -ItemType File -Value "Oposición TAI"', 'Get-Command *-Item', 'Get-Alias ls'],
  'win-copiar': [
    'Get-Help Copy-Item',
    'Get-ChildItem C:\\DirectorioA -Recurse',
    '!Copy-Item “C:\\DirectorioA\\*” “C:\\DirectorioB” -Recursive',
    'Copy-Item -Path "C:\\DirectorioA\\*" -Destination "C:\\DirectorioB" -Recurse',
    'gci C:\\DirectorioB -Rec',
  ],
  'win-firewall': [
    'netsh advfirewall show allprofiles',
    '!netsh advfirewall firewall add rule name="Puerto8443" dir=in action=allow protocol=TCP localport=8443',
    'Start-Process powershell -Verb RunAs',
    '!netsh advfirewall firewall add rule name="Puerto8443" dir=in action=permit protocol=TCP localport=8443',
    'netsh advfirewall firewall add rule name="Puerto8443" dir=in action=allow protocol=TCP localport=8443',
    'netsh advfirewall firewall show rule name="Puerto8443"',
    'New-NetFirewallRule -DisplayName "Bloquear-Telnet" -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block',
    'Test-NetConnection db01 -Port 3306',
  ],
  'win-dc': [
    'Get-WindowsFeature *AD*',
    '!Add-ADDSRole AD-Domain-Services -IncludeManagementTools',
    'Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools',
    '!Install-ADDSForest -DomainName tai.local',
    'Install-ADDSDomainController -DomainName tai.local -InstallDns',
    'Get-Service NTDS, DNS',
  ],
  'win-replicacion': ['repadmin /replsummary', 'dcdiag /q', 'Get-Service DNS', '!repadmin /syncall /AdeP', 'Start-Service DNS', 'repadmin /syncall /AdeP', 'repadmin /replsummary'],
  'win-red': [
    'ipconfig /displaydns',
    'Test-NetConnection correo.tai.local -Port 993',
    'ipconfig /flushdns',
    'Test-NetConnection correo.tai.local -Port 993',
    'net accounts',
    '!net accounts /minpwlen:12',
    'Start-Process powershell -Verb RunAs',
    'net accounts /minpwlen:12 /maxpwage:90',
  ],
  'win-sfc': ['sfc /scannow', 'DISM /Online /Cleanup-Image /RestoreHealth', 'sfc /scannow'],
  'win-iis': [
    'net start',
    'iisreset',
    '!appcmd create backup "BackupManual"',
    'appcmd add backup "BackupManual"',
    'appcmd list backup',
    '!route show',
    'route print',
    '!route -p add 10.0.5.0 mask 255.255.255.0 10.0.5.150',
    'route -p add 10.0.5.0 mask 255.255.255.0 10.30.20.150',
    'arp -a',
    'arp -d',
  ],
};

// Solución de referencia de cada práctica web: lo que el alumno acabaría
// escribiendo. Para selectores y XPath, una lista de intentos.
export const WEB = {
  'web-estructura': {
    html: `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>Becas</title></head>
<body>
  <header><h1>Becas de estudio</h1></header>
  <nav><a href="/">Inicio</a> <a href="/solicitud">Solicitud</a></nav>
  <main>
    <p>El plazo termina el 30 de junio.</p>
    <ul><li>Estar matriculado</li><li>No superar el umbral de renta</li><li>Tener aprobado el curso anterior</li></ul>
    <img src="logo.png" alt="Logotipo del Ministerio">
  </main>
  <footer>Ministerio de Educación</footer>
</body>
</html>`,
  },
  'web-formularios': {
    html: `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>x</title></head><body>
<table><thead><tr><th>Proceso</th><th>Plazas</th></tr></thead><tbody><tr><td>TAI libre</td><td>420</td></tr><tr><td>TAI interna</td><td>80</td></tr></tbody></table>
<form action="/inscripcion" method="post">
  <label for="nombre">Nombre</label> <input type="text" id="nombre" name="nombre" required>
  <input type="email" name="email" maxlength="100">
  <select name="provincia"><option>Madrid</option><option>Sevilla</option><option>Valencia</option></select>
  <button type="submit">Enviar</button>
</form></body></html>`,
  },
  'web-css': {
    css: `#principal { display: flex; gap: 1rem; }
li > a { color: green; }
.tarjeta { padding: 1rem; border: 1px solid #ccc; border-radius: 8px; }
input:required { border: 2px solid red; }
footer { text-align: center; }
@media (max-width: 600px) { #principal { flex-direction: column; } }`,
  },
  'web-xml': {
    xml: `<?xml version="1.0" encoding="UTF-8"?>
<!-- Listado de alumnos -->
<alumnos>
  <alumno id="10"><nombre>Juan Pérez</nombre><centro>IES Cervantes</centro><nota>8.5</nota></alumno>
  <alumno id="11"><nombre>Ana García</nombre><centro>Colegio Sol &amp; Luna</centro><nota>9</nota></alumno>
</alumnos>`,
  },
  'web-dtd': {
    dtd: `<!ELEMENT convocatoria (opositor+)>
<!ELEMENT opositor (nombre, nota*)>
<!ATTLIST opositor id ID #REQUIRED turno (libre|interna) "libre">
<!ELEMENT nombre (#PCDATA)>
<!ELEMENT nota (#PCDATA)>
<!ATTLIST nota ejercicio CDATA #REQUIRED>`,
    xml2: (x) => x.replace('</convocatoria>', '  <opositor id="o3"><nombre>Eva Sanz</nombre></opositor>\n</convocatoria>'),
  },
  'web-selectores': ['li > a', '#principal', '.aviso', '[required]', 'tbody tr:nth-child(odd)', 'h2 + p', 'a[href$=".pdf"]', '#menu > li:not(.activo)'],
  'web-xpath': [
    '/convocatoria/opositor/nombre',
    "//opositor[@turno='interna']",
    '//opositor[last()]/@id',
    'count(//opositor)',
    "//opositor[nota[@ejercicio='1'] > 7]/nombre",
    '//opositor[not(nota)]/nombre',
    "sum(//opositor[@id='o1']/nota)",
    '//opositor[2]/nombre/text()',
  ],
};
