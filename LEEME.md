# La Foulée: puesta en marcha

Versión que debe aparecer en Ajustes: **2027-01-02 · v17**

## A. Publicar la app (solo Ainara, desde el ordenador)

1. Descomprime el zip.
2. Entra en github.com con tu cuenta y pulsa **+ > New repository**.
3. Nombre: `la-foulee`. Elige **Public** (GitHub Pages gratis lo exige). Pulsa **Create repository**.
4. En la página del repositorio vacío, pulsa **uploading an existing file**.
5. Arrastra todo lo que hay dentro de la carpeta descomprimida, incluida la carpeta `icons`. `index.html` tiene que quedar en la raíz, no dentro de otra carpeta. Pulsa **Commit changes**.
6. Ve a **Settings > Pages**. En **Source** elige **Deploy from a branch**; en **Branch**, `main` y `/ (root)`. Pulsa **Save**.
7. Espera un par de minutos y recarga: aparecerá la dirección, del tipo `https://TU-USUARIO.github.io/la-foulee/`.

El repositorio es público: cualquiera puede ver el código y los planes, con vuestros nombres de pila. Vuestros resultados y los tokens **no** están ahí.

## B. Instalarla en el iPhone (los dos)

Mikel usa la misma dirección; no tiene que crear ningún repositorio.

1. Abre la dirección en **Safari**.
2. Pulsa **Compartir > Añadir a pantalla de inicio**.
3. Abre la app **desde el icono** y elige quién eres.

Haz todo lo demás ya dentro de la app del icono: en el iPhone, Safari y la app instalada guardan los datos por separado.

## C. Sincronización (cada uno con su cuenta de GitHub)

Mikel, si no tiene cuenta, la crea gratis en github.com. No compartáis nunca el token.

1. En github.com: foto de perfil > **Settings > Developer settings > Personal access tokens > Tokens (classic) > Generate new token (classic)**.
2. Nombre: `la-foulee`. Caducidad: 90 días (llega a la carrera). Marca **solo** la casilla **gist**.
3. Pulsa **Generate token** y cópialo; no se vuelve a mostrar.
4. En la app: **Ajustes > Sincronización**, pega el token y pulsa **Guardar y sincronizar**.
5. Para usarla también en otro dispositivo, instálala allí, elige el mismo perfil y pega tu token.

La app crea dos gists «secretos» en tu cuenta: uno con todos tus datos y otro solo con números, para compartir. «Secreto» significa que no aparece en tu perfil ni en búsquedas, pero quien tenga el enlace exacto puede leerlo.

## D. Ver los resultados del otro

1. Ainara: **Ajustes > Compartir con Mikel > Enviar mi enlace a Mikel**.
2. Mikel: pega ese enlace en **Ajustes > Enlace de Ainara** y pulsa **Guardar y leer sus resultados**.
3. Lo mismo al revés.

A partir de ahí se actualiza al abrir la app. Se comparten fechas, estados, puntuaciones, ritmos, pesos de fuerza, sensaciones y las causas de error. No se comparten las notas ni las reglas de errores, y el pulso solo si cada uno lo activa.

**ViaJacobi** usa esos mismos enlaces, pero es un plan común: las fechas, notas, precios y etapas que cambie uno le llegan al otro. Si los dos cambiáis lo mismo, queda lo último.

**Menú:** los platos y la lista de la compra también son comunes. El peso, las medidas y los datos personales solo van a la copia privada de cada uno, nunca al enlace compartido.

**Mi cuaderno** (tareas, hábitos, metas, lecturas, discos, piano, logros y diario) solo va a tu copia privada. Las fotos de la semana se quedan en cada dispositivo: no se sincronizan ni entran en la copia JSON. Se activa o se quita en Ajustes > Aspecto, igual que el tema de color.

## E. Recordatorio diario

1. **Ajustes > Recordatorio diario**: elige la hora y pulsa **Crear archivo .ics**.
2. En el menú de compartir, envíatelo con **Mail** y abre el adjunto, o guárdalo en **Archivos** y ábrelo desde ahí. Pulsa **Añadir todo**.
3. Guárdalo en un calendario nuevo, por ejemplo «La Foulée». Si luego movéis sesiones, borra ese calendario y crea el archivo otra vez: el calendario del móvil no se actualiza solo.

## F. Actualizaciones

1. Descomprime el zip nuevo (trae solo los archivos cambiados).
2. En el repositorio: **Add file > Upload files**, arrastra los archivos y pulsa **Commit changes**.
3. Un par de minutos después, en la app: **Ajustes > 🔄 Buscar actualización**. Comprueba que sale la versión nueva.

Los resultados no se tocan: están en el móvil y en vuestro gist, no en estos archivos.
