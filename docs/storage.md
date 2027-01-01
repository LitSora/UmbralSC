# Persistencia local de UmbralSC · 8.4.1

El HTML funciona sin instalar un cliente remoto. El adaptador createDeviceStore recibe una función que abre el almacenamiento de forma diferida, para que la mera carga del script funcione aunque el navegador deniegue el acceso.

| Ámbito | Contenido | Regla |
| --- | --- | --- |
| Espacio local | velasatar-workspace-v1 | Sobre v1 compatible con 3.10, validado por checkedBackup. Incluye datos personales y de organización. Nunca enviar el sobre íntegro. |
| Recuperación | velasatar-workspace-v1-previous | Conservar el estado anterior antes de importar. Si falla la copia, detener la importación. |
| Dispositivo | velasatar-theme, umbral-sidebar-v1, umbral-help-invitation-v1 | Preferencias independientes, solo locales. |
| Migración | umbral-stars-v2 | Fusionar destinos sin duplicados. Retirar la clave antigua solo tras guardar. |
| Intercambio colectivo | Velasatar/1 | Solo fecha, formato, equipo e inventario. Revisar alias y notas antes de compartir. |

## Fallos y límites

Una lectura fallida bloquea las escrituras del espacio hasta recargar. Si los datos son inválidos se conservan para recuperación. El guardado compara la última cadena leída con la actual. Ante un cambio externo, exportar los cambios locales si procede y recargar. La comparación y la escritura son dos operaciones separadas. No resuelven carreras simultáneas ni fusionan cambios.

## Frontera futura

Mantener la API local síncrona. Introducir la comunicación asíncrona fuera de store y de los manejadores de interfaz. Separar el perfil autenticado de cada organización y exigir pertenencia verificada antes de leer o escribir información compartida. Los alias locales no representan cuentas ni otorgan permisos. La migración remota requiere selección explícita, validación de campos y gestión de conflictos. Esta versión no implementa cliente, autenticación ni sincronización.

## Verificación y vuelta atrás

Ejecutar la batería de qa con el servidor en el puerto 8000. El workflow de esta rama comprueba el SHA-256 del HTML. La prueba sin red usa el documento local interceptado, sin caché de aplicación. Para volver a la base, abrir la rama release/8.4.0-3.10 en un perfil aislado tras exportar una copia completa. No abrir el mismo almacenamiento con la versión 3.9.
