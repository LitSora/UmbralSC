# UmbralSC · Registro y acceso con Supabase Auth

Rama de integración 8.4.3.2. Sustituye la vista previa de 8.4.3.1. El modo invitado sigue siendo el predeterminado y no solicita datos. Abrir la guía con file: permite leerla como invitado. Para acceder a una cuenta usar HTTPS o loopback de desarrollo.

## Flujo

- Registro con email y contraseña de al menos diez caracteres en la interfaz. Antes de enviar el registro se verifica que el proveedor de email y las altas estén habilitados y que no exista confirmación automática. La política efectiva de contraseña también debe aplicarse en el servidor.
- La solicitud incluye un desafío PKCE S256 y una URL de retorno sin consulta ni fragmento. Solo el verificador temporal y su fecha se conservan en sessionStorage de la pestaña. No se guarda la contraseña. Un nuevo registro sustituye el verificador de esa pestaña.
- Supabase confirma el correo al abrir el enlace. Si vuelve a la pestaña original con un código y un verificador vigente, se intercambia el código y se valida el usuario con Auth. En otra pestaña se puede iniciar sesión con la contraseña una vez confirmado el correo. El cliente no adopta tokens de un fragmento.
- La identidad se acepta solo con correo confirmado y usuario coincidente. Sesión en memoria hasta recargar, cerrar sesión o caducar. El cierre solicita revocación local a Supabase. Sin renovación automática en esta fase. Los registros del navegador se mantienen locales y no sirven como autorización.
- Las pruebas de cuenta usan una instancia aislada y un buzón de captura. El proyecto alojado solo recibe una consulta de ajustes públicos en CI. No usar credenciales reales en pruebas ni publicar trazas de enlaces.

## Antes de habilitar en un dominio

1. Confirmar el dominio y la ruta definitiva del HTML. Añadir la URL HTTPS exacta a la lista de redirecciones de Supabase y revisar Site URL. No autorizar comodines ni enlaces de GitHub que muestran código.
2. En Auth comprobar Email, alta y confirmación de correo. Mantener el enlace de confirmación de Supabase en la plantilla. Verificar la política de correo y los límites sin contratar servicios.
3. Probar con una dirección autorizada del equipo. Revisar la entrega, el enlace válido y su reutilización, el retorno, la nueva sesión y la salida sin exponer códigos.
4. Si el navegador se comparte, cerrar sesión. La información de invitado sigue siendo visible en el mismo perfil. No hay migración ni permisos de organización automáticos.

Ver [confirmación y contraseña](https://supabase.com/docs/guides/auth/passwords), [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow) y [correo](https://supabase.com/docs/guides/auth/auth-smtp).
