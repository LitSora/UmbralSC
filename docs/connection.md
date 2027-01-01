# UmbralSC 8.4.2 · Comprobación de LitSora Backend

En Favoritos y copias, dentro de Mi espacio, pulsa Comprobar conexión. El cliente REST integrado hace una sola consulta GET a /auth/v1/settings con la clave publicable. La URL y la clave publicable son visibles en el HTML. Nunca introducir secretos, tokens de usuario ni claves de servicio.

La consulta no se ejecuta al cargar, no usa cookies ni remite la URL de origen como Referer. El servicio recibe los metadatos de red habituales. El cliente rechaza redirecciones, cancela a los ocho segundos y no reintenta automáticamente. Valida la estructura de la respuesta en memoria y la descarta. La consulta confirma disponibilidad de Auth. No acredita sesiones, autorización de datos, ni conectividad con tablas o RPC.

La aplicación sigue usando el adaptador local. No se añade SDK externo ni se crean cuentas. Para las pruebas de navegador, CHECK_LITSORA=1 habilita la única comprobación real. El resto de los casos usan respuestas simuladas. El workflow de integración usa permisos de lectura.

Para volver a la fase anterior utilizar la rama integration/8.4.1-storage. No se necesita migración de datos.
