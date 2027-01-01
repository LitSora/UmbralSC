# UmbralSC · Acceso y autenticación · 8.4.3.1

## Contrato de esta entrega

La navegación se abre como invitado. El botón de cuenta de la barra superior abre un diálogo nativo y conserva la ruta, el foco de retorno y el espacio local. Los campos son texto ilustrativo. No hay formularios, envío de correo, SDK de identidad, tokens ni escrituras de sesión. El diagnóstico de disponibilidad de 8.4.2 sigue siendo independiente. No equivale a una sesión válida.

## Diseño de estados para la implementación posterior

| Estado | Entrada y salida | Experiencia |
| --- | --- | --- |
| Invitado | Inicio sin sesión o cierre confirmado | Guía y funciones locales. Acceso voluntario y reversible. |
| Comprobando | Reanudación con sesión previa | Mantener disponible la guía. No mostrar datos privados mientras se valida. |
| Solicitud pendiente | Envío explícito de registro o acceso | Un envío por operación. Cancelar descarta respuestas tardías. |
| Verificación pendiente | Registro aceptado | Instrucción genérica para consultar el correo. Reenvío limitado. |
| Autenticado | Identidad confirmada por el servicio | Perfil de cuenta separado. Sin pertenencia automática a Velasatar. |
| Sin red o sesión caducada | Error de validación o renovación | Suspender operaciones remotas. Mantener el espacio de invitado y ofrecer reintento. |
| Recuperación | Solicitud de enlace y retorno válido | Respuesta neutra. Solo permitir cambio de contraseña con contexto de recuperación verificado. |
| Cierre | Acción del usuario o revocación | Invalidar operaciones en curso, limpiar estado privado y volver al invitado. Si falla la revocación remota, informar sin prometer cierre global. |

## Separación de responsabilidades

1. La interfaz futura solo envía intenciones al controlador de sesión. El controlador publica estado, identidad mínima y errores aptos para el usuario. No expone tokens a componentes de vista. Rechaza respuestas de operaciones de una sesión anterior.
2. Un único cliente de Supabase Auth gestionará registro, inicio, renovación y salida. Configuración de navegador limitada a URL y clave publicable. Nunca incluir claves de servicio. Mantener credenciales y tokens fuera del espacio local, copias, telemetría y mensajes. Propuesta inicial de sesión en memoria sin opción de persistencia hasta validar 8.4.3.3.
3. Separar identidad de pertenencia. Resolver la organización mediante membresías vigentes del servidor. Aplicar RLS y RPC autorizadas también cuando la interfaz oculta una acción. Ni el alias ni el correo ni los metadatos editables conceden permisos. No aceptar un org_id de la interfaz como prueba.
4. El adaptador local conserva la clave v1 sin migración automática. No vincular datos del navegador al primer usuario que acceda. En un dispositivo compartido siguen visibles los datos locales del invitado. Explicar ese límite antes de importar. Una futura migración exigirá selección, copia y confirmación. Aislar cachés por usuario y organización y vaciarlas al cambiar de contexto.
5. Reservar confirmación y recuperación para retornos HTTPS autorizados de forma explícita con PKCE. Separar callbacks de las rutas por ancla de la guía. Limpiar parámetros tras validar. No admitir redirecciones arbitrarias. Los archivos abiertos directamente conservan el modo invitado. No se ha configurado una URL de retorno en esta fase.

## Criterios de las próximas entregas

- 8.4.3.2. Formularios reales accesibles, autocompletado semántico, confirmación de correo, límites de solicitudes y errores sin enumeración de cuentas. Probar registro, duplicados y credenciales incorrectas.
- 8.4.3.3. Validar caducidad, renovación, revocación, cierre entre pestañas, pérdida de red, cambio de usuario y bloqueo de datos de otra sesión. No asumir revocación instantánea de un JWT ya emitido.
- 8.4.3.4. Verificar retornos con enlaces caducados, usados o manipulados y cambio de contraseña.
- 8.4.3.5. Regresión móvil y escritorio, revisión de accesibilidad, aislamiento, copias, logs y limpieza de usuarios ficticios.

Referencias de implementación: [sesiones](https://supabase.com/docs/guides/auth/sessions), [redirecciones](https://supabase.com/docs/guides/auth/redirect-urls), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
