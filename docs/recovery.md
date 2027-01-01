# Recuperación de acceso · 8.4.3.4

Usar «¿Has olvidado tu contraseña?» en el diálogo de cuenta. La solicitud envía solo el correo y el desafío PKCE. La respuesta evita confirmar si existe la cuenta. El enlace debe abrirse en la misma pestaña donde se solicitó. Si el correo abre otra, iniciar una solicitud nueva y abrir su enlace en la pestaña original.

La guía limpia el código de la dirección y exige un verificador temporal de recuperación. Tras consultar al servicio de identidad, muestra el formulario de cambio y mantiene la interfaz como invitado. El acceso de recuperación se usa en memoria durante un máximo de diez minutos y se solicita su cierre al cancelar o completar la operación. La separación del formulario es un control de interfaz y no sustituye los permisos del servidor. Tras cambiar la contraseña hay que iniciar sesión de nuevo.

La prueba usa Auth y buzón locales. Los plazos del correo del proyecto alojado no se modifican. Comprobar plantilla, entrega y redirección HTTPS autorizada antes de abrir el servicio a terceros.