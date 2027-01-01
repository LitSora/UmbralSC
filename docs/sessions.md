# Sesiones de UmbralSC · 8.4.3.3

La sesión solo existe en memoria. Al recargar se vuelve a invitado. El verificador temporal PKCE de registro sigue separado de las credenciales de sesión. El perfil local no se sube ni se borra al salir.

Se programa una renovación antes del vencimiento, como máximo 60 segundos antes y para sesiones cortas al transcurrir el 75 % de la vigencia. No se renuevan automáticamente sesiones de cinco segundos o menos. La renovación manual utiliza la misma operación. Solo se permite una en curso. El usuario obtenido de Auth debe estar confirmado y coincidir con la sesión anterior. Un fallo de red, identidad distinta o token rechazado devuelve al invitado. Al volver a una pestaña se revisa el vencimiento.

El botón de salida descarta inmediatamente la identidad local y solicita logout de la sesión a Auth. Si está disponible, BroadcastChannel avisa a las otras pestañas abiertas del mismo origen con un mensaje sin identificadores ni tokens. Cada una solicita su propia salida. No hay cierre global de dispositivos ni garantía para pestañas suspendidas. Salir sin conexión no confirma revocación en servidor. Recargar no equivale a revocar. La revocación del token de renovación no implica que un JWT ya emitido deje de ser válido antes de expirar.

Pruebas con Auth y correo aislados, sin cuentas alojadas. La entrega de correo en un dominio real sigue pendiente en LIT-14.
