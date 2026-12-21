# Patitas

Álbum de fotos para las dos perritas, con música y galería compartida.

## Configuración de Supabase

1. Ejecuta [`supabase/schema.sql`](./supabase/schema.sql) en el SQL Editor del proyecto.
2. En **Authentication → Users**, comprueba que exista la cuenta de quien subirá fotos. Si todavía no tiene contraseña, primero sigue el paso 5 para crearla.
3. En el SQL Editor, autoriza el correo de esa cuenta:

   ```sql
   update public.gallery_settings
   set uploader_email = lower('CORREO_AUTORIZADO')
   where singleton = true;
   ```

4. Completa estas variables en `.env` con el Project URL y la clave publishable/anon:

   ```env
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   ```

5. Abre la app. En el acceso, escribe el correo y pulsa **No tengo contraseña: crear o restablecer**. Abre el mensaje de recuperación que envía Supabase y sigue el enlace; la app mostrará un formulario para guardar la contraseña. Si Supabase indica que el correo no está confirmado, confírmalo una vez desde **Authentication → Users**.

Para que el enlace de recuperación vuelva a la app, agrega el dominio de Vercel en **Authentication → URL Configuration → Redirect URLs**. Si también harás la recuperación en local, agrega el origen local que uses. No se envía un enlace en cada inicio de sesión: después de crear la contraseña, se entra normalmente con correo y contraseña.

Solo la cuenta autorizada puede ver, subir, editar y borrar fotos. El bucket es privado. No uses la clave `service_role` en el frontend.

## Desarrollo local

```sh
npm install
npm run dev
```
