/* =========================================================================
   CATÁLOGO DE LA WEB
   -------------------------------------------------------------------------
   Este es el ÚNICO archivo que hay que tocar para añadir o cambiar temas,
   bloques y actividades. La página lo lee al abrirse y lo pinta todo sola.

   ESTRUCTURA
     temas → bloques → archivos

   - Un TEMA tiene: id (sin espacios), nombre (lo que se ve), carpeta
     (donde están sus archivos, dentro de "temas/") y una lista de bloques.
   - Un BLOQUE tiene:
       numero  "01", "02"… (si hay teoría y actividad con el mismo número,
               salen juntas, primero la teoría)
       tipo    "teoria" o "actividad"
       titulo  lo que se ve en la tarjeta
       archivos  lista de uno o más HTML (se muestran en este orden)
       proximamente: true   (opcional) tarjeta de «Próximamente», sin descargas
   - Un ARCHIVO tiene:
       archivo   ruta dentro de la carpeta del tema
       titulo    (opcional) nombre del HTML; si el bloque solo tiene un
                 archivo, se puede omitir y se usa el título del bloque
       palabras  (opcional) palabras clave para el buscador, separadas por comas

   CÓMO AÑADIR…
   · Una actividad nueva a un tema: copia el HTML en la carpeta del tema y
     añade un bloque { numero, tipo: "actividad", titulo, archivos: [...] }.
   · Un HTML más a una actividad: añade otra línea en su lista "archivos".
   · Un tema nuevo: crea su carpeta en temas/ y copia un tema entero de
     abajo (desde la llave { hasta la llave },) cambiando sus datos.

   SCORM: las actividades tienen el botón «Descargar para Moodle» y el
   paquete se genera solo en el navegador. Cada HTML de una actividad debe
   cumplir el contrato SIM v1 (ver README.md). La teoría no lleva SCORM.

   Cuidado con la sintaxis: cada texto va "entre comillas" y cada elemento
   de una lista termina en coma.
   ========================================================================= */

window.CATALOGO = {

  titulo: "Simuladores para Sistemas Informáticos",
  autor: "Carlos Casas",

  /* ----- CARRUSEL DE LA CABECERA --------------------------------------
     enlace: id del tema ("tema08") o de un bloque concreto, que se forma
     así: idDelTema-bNÚMERO-tipo  →  "tema09-b02-actividad"            */
  carrusel: [
    { titulo: "Simuladores de cableado",
      texto: "Explica cableado estructurado utilizando simuladores guiados de rack y plano.",
      imagen: "img/carrusel/rack.png",
      enlace: "tema09-b02-actividad" },

    { titulo: "Simuladores de Active Directory",
      texto: "Explica los pasos de cómo gestionar recursos en red mediante herramientas visuales.",
      imagen: "img/carrusel/ad.png",
      enlace: "tema08" },

    { titulo: "Simuladores de red",
      texto: "Explica elementos de red de forma técnica pero visual.",
      imagen: "img/carrusel/red.png",
      enlace: "tema05-b02-actividad" },

    { titulo: "Simuladores de Linux",
      texto: "Explica los comandos y comprueba que los alumnos son capaces de resolver problemas sencillos de forma automática.",
      imagen: "img/carrusel/linux.png",
      enlace: "tema02-b01-actividad" },
  ],

  /* ----- TEMAS ---------------------------------------------------------- */
  temas: [

    {
      id: "tema01",
      nombre: "Tema 1 · Introducción",
      carpeta: "temas/tema01_introduccion",
      bloques: [

        { numero: "01", tipo: "teoria", titulo: "El sistema informático",
          archivos: [
            { archivo: "01_teoria_sistema_informatico.html",
              palabras: "hardware, software, componentes, Sistema informático, Personas" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Montaje de equipos", proximamente: true,
          archivos: [
            { archivo: "02_actividad_montaje_equipos/proximamente.html",
              palabras: "montaje, ensamblar, placa base, componentes" },
          ] },

        { numero: "03", tipo: "teoria", titulo: "Máquinas virtuales",
          archivos: [
            { archivo: "03_teoria_maquinas_virtuales.html",
              palabras: "virtualización, hipervisor, Red: puente y NAT, Instalación desde ISO, VirtualBox y discos" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "Simulador de VirtualBox",
          archivos: [
            { archivo: "03_actividad_virtualbox.html",
              palabras: "virtualbox, máquina virtual, ISO, Servicio a importar, Configuración del servicio, Nombre y sistema operativo, Instalación desatendida, Hardware, Disco duro virtual, Ubicación y tamaño del disco duro" },
          ] },
      ],
    },

    {
      id: "tema02",
      nombre: "Tema 2 · Comandos básicos de Linux",
      carpeta: "temas/tema02_comandos_linux",
      bloques: [

        { numero: "01", tipo: "actividad", titulo: "Comandos básicos de Linux",
          archivos: [
            { archivo: "01_actividad_comandos_linux.html",
              palabras: "terminal, ls, cd, mkdir, cp, mv, rm, cat, ln, Elementos básicos" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Expresiones regulares",
          archivos: [
            { archivo: "02_actividad_regex.html",
              palabras: "regex, grep, sed, grep: búsqueda de texto, sed: sustitución de texto, Clases y cuantificadores, Anclas, límites y alternativas, Lookarounds y modo perezoso" },
          ] },

        { numero: "03", tipo: "teoria", titulo: "Repositorios y licencias",
          archivos: [
            { archivo: "03_teoria_repositorios_licencias.html",
              palabras: "software libre, GPL, Repositorios, Instalación, Licencias, Creative Commons" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "Gestión de paquetes: apt y dpkg",
          archivos: [
            { archivo: "03_actividad_paquetes_apt.html",
              palabras: "apt, dpkg, instalar, paquetes, apt list, update, upgrade e install, Licencia de un paquete, Hash e instalación de un .deb, Desinstalar un programa" },
          ] },
      ],
    },

    {
      id: "tema03",
      nombre: "Tema 3 · Usuarios y grupos",
      carpeta: "temas/tema03_usuarios_grupos",
      bloques: [

        { numero: "01", tipo: "teoria", titulo: "Usuarios, grupos y permisos",
          archivos: [
            { archivo: "01_teoria_usuarios_grupos_permisos.html",
              palabras: "chmod, chown, Usuarios y grupos, Permisos, Cambiar permisos" },
          ] },

        { numero: "01", tipo: "actividad", titulo: "Usuarios y permisos",
          archivos: [
            { titulo: "Usuarios y grupos", archivo: "01_actividad_usuarios_permisos/1_usuarios_grupos.html",
              palabras: "useradd, groupadd, passwd, Usuarios y grupos" },
            { titulo: "Grupos principales, secundarios y sudo", archivo: "01_actividad_usuarios_permisos/2_grupos_sudo.html",
              palabras: "usermod, sudo, gpasswd, Grupos principales, secundarios y sudo" },
            { titulo: "Permisos", archivo: "01_actividad_usuarios_permisos/3_permisos.html",
              palabras: "chmod, rwx, octal, Modificar permisos, Permisos de un archivo, Permisos de un directorio" },
            { titulo: "Cambiar propietarios", archivo: "01_actividad_usuarios_permisos/4_cambiar_propietarios.html",
              palabras: "chown, chgrp, Cambiar dueño y grupo dueño" },
            { titulo: "Permisos especiales", archivo: "01_actividad_usuarios_permisos/5_permisos_especiales.html",
              palabras: "SUID, SGID, sticky bit, SGID en directorios" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Automatizar con scripts",
          archivos: [
            { titulo: "Primeros scripts", archivo: "02_actividad_automatizar/1_scripts_bash.html",
              palabras: "bash, script, variables, Crear y ejecutar un script, Ejercicio práctico" },
            { titulo: "read, if, for y while", archivo: "02_actividad_automatizar/2_scripts_bash_2.html",
              palabras: "bash, bucles, condiciones, Leer datos con read, Condiciones con if, Bucle for con números, Crear grupos desde un CSV, Menú con while y read" },
            { titulo: "PATH y archivos de inicio", archivo: "02_actividad_automatizar/3_entorno_bash.html",
              palabras: "bash, PATH, bashrc, profile, La variable PATH, .bashrc y .profile, El directorio /etc/profile.d" },
          ] },

        { numero: "03", tipo: "teoria", titulo: "Procesos en Linux",
          archivos: [
            { archivo: "03_teoria_procesos_linux.html",
              palabras: "procesos, PID, Qué es un proceso, Jerarquía, Estados, Recursos" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "Simulador de procesos",
          archivos: [
            { archivo: "03_actividad_procesos.html",
              palabras: "ps, kill, top, nice, systemctl, ps, pstree y kill, Prioridades: nice y renice, Daemons con systemctl" },
          ] },
      ],
    },

    {
      id: "tema04",
      nombre: "Tema 4 · Discos y seguridad de datos",
      carpeta: "temas/tema04_discos_seguridad",
      bloques: [

        { numero: "01", tipo: "teoria", titulo: "Discos, /dev y montaje",
          archivos: [
            { archivo: "01_teoria_discos_montaje.html",
              palabras: "particiones, mount, Discos en /dev, Montar" },
          ] },

        { numero: "01", tipo: "actividad", titulo: "Gestión del almacenamiento",
          archivos: [
            { titulo: "Montaje de discos", archivo: "01_actividad_almacenamiento/1_montaje_discos.html",
              palabras: "fdisk, mkfs, mount, particiones, Montar discos nuevos en Linux, sdb, sdc, sda" },
            { titulo: "Montaje automático con fstab", archivo: "01_actividad_almacenamiento/2_fstab.html",
              palabras: "fstab, UUID, blkid, Configurar el montaje automático, sdb, sda" },
            { titulo: "Recuperar archivos con testdisk", archivo: "01_actividad_almacenamiento/3_testdisk.html",
              palabras: "testdisk, recuperación, Recuperación de datos, sdb, sdc, sda" },
            { titulo: "Cifrar particiones con cryptsetup", archivo: "01_actividad_almacenamiento/4_cryptsetup.html",
              palabras: "cryptsetup, LUKS, cifrado, Encriptación, sdb, sda" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Copias de seguridad con rsync",
          archivos: [
            { archivo: "02_actividad_backups_rsync.html",
              palabras: "rsync, backup, cron, ssh, Copias locales con rsync, Copias a otro servidor (SSH), Automatizar la copia" },
          ] },

        { numero: "03", tipo: "teoria", titulo: "RAID 0, 1 y 5",
          archivos: [
            { archivo: "03_teoria_raid.html",
              palabras: "RAID, redundancia, Qué es RAID, Niveles 0, 1 y 5, Comparativa" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "RAID con mdadm",
          archivos: [
            { archivo: "03_actividad_raid.html",
              palabras: "mdadm, RAID, Preparación y RAID0, Gestionar RAIDs" },
          ] },
      ],
    },

    {
      id: "tema05",
      nombre: "Tema 5 · Red",
      carpeta: "temas/tema05_red",
      bloques: [

        { numero: "01", tipo: "teoria", titulo: "Componentes de red",
          archivos: [
            { archivo: "01_teoria_componentes_red.html",
              palabras: "switch, router, MAC, IP, Componentes, MAC e IP" },
          ] },

        { numero: "01", tipo: "actividad", titulo: "Configurar la red en Ubuntu",
          archivos: [
            { titulo: "Ver la configuración de red", archivo: "01_actividad_configurar_red/1_netplan_1.html",
              palabras: "ip addr, ip route, DNS, Interfaces, IP, rutas y DNS, Identifica la configuración" },
            { titulo: "Configurar la red con netplan", archivo: "01_actividad_configurar_red/2_netplan_2.html",
              palabras: "netplan, IP fija, IP fija con netplan, Segunda interfaz y ruta estática" },
            { titulo: "Gestionar las interfaces", archivo: "01_actividad_configurar_red/3_netplan_3.html",
              palabras: "networkctl, interfaces, Bajar y subir una interfaz, networkctl, IP temporales y reinicio, Arregla la red" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Cómo funcionan las redes",
          archivos: [
            { titulo: "El switch y la tabla MAC", archivo: "02_actividad_explicacion_redes/1_switch_tabla_mac.html",
              palabras: "switch, MAC, trama, Trama Ethernet, Comunicación entre PC-A y PC-B, ¿Quién acepta la trama?" },
            { titulo: "Máscara de subred", archivo: "02_actividad_explicacion_redes/2_mascara_subredes.html",
              palabras: "máscara, subredes, CIDR, binario, La IP en binario, La máscara de subred, La dirección de red, Broadcast y rango de hosts, Hosts por red" },
            { titulo: "Protocolo ARP", archivo: "02_actividad_explicacion_redes/3_arp.html",
              palabras: "ARP, ICMP, ping, Configuración y tabla ARP, Petición y respuesta ARP, ARP hacia la puerta de enlace, Trama Ethernet, Paquete ARP, Paquete IPv4, Mensaje ICMP" },
            { titulo: "NAT y CGNAT", archivo: "02_actividad_explicacion_redes/4_nat.html",
              palabras: "NAT, CGNAT, IP pública, Router de casa, PC del vecino, Router del vecino, CGNAT del proveedor, La ida: de tu casa a Internet, La vuelta: la respuesta, Tu vecino también navega" },
            { titulo: "Encapsulamiento", archivo: "02_actividad_explicacion_redes/5_encapsulamiento.html",
              palabras: "TCP/IP, capas, OSI, Cómo funciona el encapsulamiento, Encapsula una petición web" },
          ] },

        { numero: "03", tipo: "teoria", titulo: "Enrutamiento estático",
          archivos: [
            { archivo: "03_teoria_enrutamiento_estatico.html",
              palabras: "rutas, tabla de enrutamiento, Qué es enrutar, Rutas dinámicas" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "Enrutamiento por Internet",
          archivos: [
            { archivo: "03_actividad_enrutamiento_internet.html",
              palabras: "rutas, router, gateway, Un paquete cruza Internet, Configura las rutas" },
          ] },
      ],
    },

    {
      id: "tema06",
      nombre: "Tema 6 · Seguridad y recursos",
      carpeta: "temas/tema06_seguridad_recursos",
      bloques: [

        { numero: "01", tipo: "actividad", titulo: "Compartir recursos con Samba",
          archivos: [
            { archivo: "01_actividad_samba.html",
              palabras: "samba, smb, carpeta compartida, Acceso desde un cliente, Explorador de archivos" },
          ] },

        { numero: "02", tipo: "teoria", titulo: "Cortafuegos",
          archivos: [
            { archivo: "02_teoria_firewall.html",
              palabras: "firewall, cortafuegos, Reglas en orden" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Cortafuegos con iptables",
          archivos: [
            { titulo: "La cadena FORWARD", archivo: "02_actividad_iptables/1_iptables_1.html",
              palabras: "iptables, FORWARD, firewall, El firewall y sus reglas, Recorrido de un paquete por las reglas, Decide tú: ¿pasa o no pasa?" },
            { titulo: "Crear reglas en FORWARD", archivo: "02_actividad_iptables/2_iptables_2.html",
              palabras: "iptables, reglas, Crear reglas: ACCEPT, DROP y REJECT, Reglas para servidores y trabajadores, Ordenar, editar y guardar las reglas" },
            { titulo: "INPUT y OUTPUT", archivo: "02_actividad_iptables/3_iptables_3.html",
              palabras: "iptables, INPUT, OUTPUT, INPUT: tráfico hacia el firewall, OUTPUT: tráfico que sale del firewall" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "Protocolos seguros",
          archivos: [
            { titulo: "Protocolos seguros y no seguros", archivo: "03_actividad_protocolos_seguros/1_protocolos_seguros.html",
              palabras: "HTTP, HTTPS, cifrado, HTTP: datos en claro, HTTPS: datos cifrados, ¿Qué parte es segura?" },
            { titulo: "Wireshark y las capas TCP/IP", archivo: "03_actividad_protocolos_seguros/2_wireshark.html",
              palabras: "wireshark, captura, paquetes, Capturar con Wireshark, Filtrar los paquetes HTTP, Las capas de un paquete, HTTP viaja sin cifrar" },
          ] },
      ],
    },

    {
      id: "tema07",
      nombre: "Tema 7 · Conceptos de seguridad",
      carpeta: "temas/tema07_conceptos_seguridad",
      bloques: [

        { numero: "01", tipo: "teoria", titulo: "Seguridad informática",
          archivos: [
            { archivo: "01_teoria_seguridad_informatica.html",
              palabras: "amenazas, medidas, Qué se protege" },
          ] },

        { numero: "01", tipo: "actividad", titulo: "Auditoría de seguridad en EcoSolutions",
          archivos: [
            { archivo: "01_actividad_auditoria_ecosolutions.html",
              palabras: "auditoría, seguridad física, Visita a EcoSolutions, Operaciones · puestos, Operaciones · sala de espera, Salas de reuniones, Sala de reuniones · dentro, Contabilidad, Cuarto de limpieza · entrada, Cuarto de limpieza · servidores" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Ataques en red I",
          archivos: [
            { titulo: "Ataques de red básicos", archivo: "02_actividad_ataques_red_1/1_ataques_red_basicos.html",
              palabras: "fuerza bruta, escaneo de puertos, sniffing, DMZ · servidores públicos, Red de la clínica, Red de la academia, Escaneo de puertos y reconocimiento, Sniffing por conexión inalámbrica, Identifica el ataque" },
            { titulo: "VPN", archivo: "02_actividad_ataques_red_1/2_vpn.html",
              palabras: "VPN, túnel, wifi abierta, Hotel · Wi-Fi abierta, Empresa · red privada, Oficina de Valencia, Sede de Madrid, Tienda de Alicante, Sede central, Qué es una VPN" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "Ataques en red II",
          archivos: [
            { titulo: "Ataques DoS y DDoS", archivo: "03_actividad_ataques_red_2/1_dos_ddos.html",
              palabras: "DoS, DDoS, botnet, Clientes legítimos, Red de la tienda, Botmaster, Servidor C&C, Cliente legítimo, Dispositivos domésticos, DoS: denegación de servicio" },
            { titulo: "DNS spoofing", archivo: "03_actividad_ataques_red_2/2_dns_spoofing.html",
              palabras: "DNS, spoofing, phishing, Casa de Ana, Cafetería · Wi-Fi abierta, Servidor del atacante, Clientes del proveedor, Dominio banco.test, DNS: de nombres a direcciones IP, www.banco.test" },
          ] },
      ],
    },

    {
      id: "tema08",
      nombre: "Tema 8 · Dominios",
      carpeta: "temas/tema08_dominios",
      bloques: [

        { numero: "01", tipo: "actividad", titulo: "El dominio y el controlador",
          archivos: [
            { titulo: "Qué es un dominio", archivo: "01_actividad_dominio/1_dominio.html",
              palabras: "dominio, Active Directory, grupo de trabajo, 3 PC · no comparten archivos, 60 PC en las aulas, 12 PC · carpetas compartidas, El dominio y el controlador, Las piezas de Active Directory" },
            { titulo: "Preparar la red", archivo: "01_actividad_dominio/2_red.html",
              palabras: "IP, Windows Server, El plan de direcciones, Configurar el servidor, Configurar el cliente, Comprobar la conectividad" },
            { titulo: "Instalar el controlador de dominio", archivo: "01_actividad_dominio/3_controlador.html",
              palabras: "AD DS, controlador de dominio, Agregar el rol AD DS, Promover a controlador de dominio, Comprobar la instalación" },
            { titulo: "El DNS del dominio", archivo: "01_actividad_dominio/4_dns.html",
              palabras: "DNS, zona inversa, reenviadores, Asistente para nueva zona, Finalización del Asistente para nueva zona, Qué ha creado el asistente, Registros y zona inversa, Comprobar desde el cliente" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Gestionar Active Directory",
          archivos: [
            { titulo: "Unir equipos al dominio", archivo: "02_actividad_gestionar_ad/1_unir_equipos.html",
              palabras: "unir al dominio, Windows, Cambios en el dominio o el nombre del equipo, Asistente para nueva zona, Finalización del Asistente para nueva zona, Cómo encuentra el cliente al controlador, Unir un Windows 11, Iniciar sesión con un usuario del dominio, Decide: diagnosticar fallos" },
            { titulo: "Usuarios, grupos y unidades organizativas", archivo: "02_actividad_gestionar_ad/2_usuarios_grupos.html",
              palabras: "usuarios, grupos, UO, Cambios en el dominio o el nombre del equipo, Asistente para nueva zona, Finalización del Asistente para nueva zona, Consultas guardadas, Unidades organizativas, Mover objetos" },
            { titulo: "Directivas de grupo", archivo: "02_actividad_gestionar_ad/3_directivas.html",
              palabras: "GPO, directivas, Ajustar la configuración del equipo, Cambios en el dominio o el nombre del equipo, Asistente para nueva zona, Finalización del Asistente para nueva zona, Consultas guardadas, Qué es una directiva de grupo, Crear y enlazar una directiva, Orden y herencia" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "Caso final",
          archivos: [
            { archivo: "03_actividad_caso_final.html",
              palabras: "Active Directory, caso práctico, Ajustar la configuración del equipo, Cambios en el dominio o el nombre del equipo, Asistente para nueva zona, Finalización del Asistente para nueva zona, Consultas guardadas, Llega un equipo nuevo, Altas, bajas y cambios, Normas de la empresa" },
          ] },
      ],
    },

    {
      id: "tema09",
      nombre: "Tema 9 · Cableado estructurado",
      carpeta: "temas/tema09_cableado",
      bloques: [

        { numero: "01", tipo: "actividad", titulo: "Plano de cableado estructurado",
          archivos: [
            { archivo: "01_actividad_cableado_estructurado.html",
              palabras: "cableado, plano, RJ45, metros, Cableado estructurado, Conectar la oficina, Calcular los metros, Conectar todo, Contar conexiones, Switch central" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Monta tu rack",
          archivos: [
            { titulo: "Tutorial", archivo: "02_actividad_rack/1_tutorial.html",
              palabras: "rack, patch panel, switch" },
            { titulo: "Oficina con rack de 9U", archivo: "02_actividad_rack/2_oficina_9u.html",
              palabras: "rack, 9U, oficina" },
            { titulo: "CPD con rack de 42U", archivo: "02_actividad_rack/3_cpd_42u.html",
              palabras: "rack, 42U, CPD, servidores" },
            { titulo: "Rack libre", archivo: "02_actividad_rack/4_rack_libre.html",
              palabras: "rack, montaje libre" },
          ] },

        { numero: "03", tipo: "teoria", titulo: "Sistemas de alimentación ininterrumpida",
          archivos: [
            { archivo: "03_teoria_sai.html",
              palabras: "SAI, UPS" },
          ] },

        { numero: "03", tipo: "actividad", titulo: "SAI en el rack",
          archivos: [
            { archivo: "03_actividad_sai.html",
              palabras: "SAI, UPS, rack, alimentación" },
          ] },
      ],
    },

    {
      id: "miscelanea",
      nombre: "Miscelánea",
      carpeta: "temas/miscelanea",
      bloques: [

        { numero: "01", tipo: "teoria", titulo: "Docker y contenedores",
          archivos: [
            { archivo: "01_teoria_docker.html",
              palabras: "docker, contenedores, Qué es Docker, Contenedores y VM" },
          ] },

        { numero: "01", tipo: "actividad", titulo: "Docker",
          archivos: [
            { titulo: "Docker en Ubuntu Server", archivo: "01_actividad_docker/1_docker_ubuntu.html",
              palabras: "docker, imágenes, contenedores, Instalación de docker, Configuraciones básicas de docker, Mostrar cómo se ha creado el contenedor" },
            { titulo: "Docker en red: servidores web", archivo: "01_actividad_docker/2_docker_red_web.html",
              palabras: "docker, nginx, apache, redes, Dos contenedores web en puertos diferentes, Imagen a partir de un contenedor, Web compleja con Dockerfile" },
            { titulo: "Docker en red: bases de datos", archivo: "01_actividad_docker/3_docker_red_bd.html",
              palabras: "docker, MySQL, Dockerfile, Dos bases de datos con docker run, Base de datos con datos iniciales (Dockerfile), Exportar e importar una base de datos" },
          ] },

        { numero: "02", tipo: "teoria", titulo: "Legislación: LOPD y LSSI",
          archivos: [
            { archivo: "02_teoria_lopd_lssi.html",
              palabras: "LOPD, LSSI, RGPD, protección de datos" },
          ] },

        { numero: "02", tipo: "actividad", titulo: "Auditoría web de EcoSolutions",
          archivos: [
            { archivo: "02_actividad_web_ecosolutions.html",
              palabras: "LSSI, cookies, aviso legal, Visita a ecosolutions.es, Libreta de observaciones, Comentarios (), Crea tu cuenta, Escríbenos, Atención al cliente, ¡Pedido n.º 48213 realizado!" },
          ] },
      ],
    },
  ],
};
