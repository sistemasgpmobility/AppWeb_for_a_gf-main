# Patitas

Álbum de fotos para las dos perritas, con música y galería compartida.

## Configuración de Supabase

1. Ejecuta [`supabase/schema.sql`](./supabase/schema.sql) en el SQL Editor del proyecto.
2. Crea la cuenta de quien podrá subir fotos en **Authentication → Users**.
3. En el SQL Editor, autoriza ese correo:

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

5. En **Authentication → URL Configuration**, permite el origen local (`http://localhost:3000`) y el dominio donde publiques la app. La persona autorizada inicia sesión mediante el enlace enviado a su correo.

Solo la cuenta autorizada puede ver, subir, editar y borrar fotos. La app muestra el formulario de acceso al abrirse y envía un enlace de inicio de sesión al correo autorizado. El bucket de fotos es privado.

Al probar desde otro dispositivo en la red local, agrega también ese origen exacto en **Authentication → URL Configuration** (por ejemplo, `http://192.168.1.20:3000`). No uses la clave `service_role` en el frontend.

## Desarrollo local

```sh
npm install
npm run dev
```
