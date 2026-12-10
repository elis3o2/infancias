# Despliegue de Infancias en Ubuntu/Debian

## Direcciones y alcance

- Público: `https://salud1.dyndns.org/formularioinfancias/`.
- Interno: `http://192.168.64.49:7451/casainfancias/`.
- La página de inicio pública es `/formularioinfancias/buscar`; la interna es
  `/casainfancias/buscar`. Cada prefijo redirige a su propia página de inicio.
  El proxy público puede conservar `/formularioinfancias/` o traducirlo a
  `/casainfancias/` al reenviar: el navegador siempre conserva la URL pública.
- La API pública está en `/formularioinfancias/api/`; Django la recibe en
  `/formularioinfancias/api/`. El acceso interno usa `/casainfancias/api/`.
  `/api/` se conserva para desarrollo.
- Gunicorn escucha solo en `127.0.0.1:8001`. Nginx recibe las conexiones externas.
- El frontend compilado usa el origen de la página, no la URL de desarrollo
  de `frontend/.env`. La misma compilación sirve para el acceso público e interno:
  la navegación, la API, los archivos compilados, las imágenes y la vuelta al
  login usan `/formularioinfancias/` afuera y `/casainfancias/` adentro.
  Vite genera rutas relativas y el HTML fija su base desde la URL del navegador
  antes de cargar el primer archivo, también al recargar rutas profundas.

Estos archivos son plantillas: todavía hay que configurar el servidor real.
No se ejecutan migraciones, cambios de esquema ni modificaciones de archivos `.db`.

### Cambio de prefijo en una instalación existente

Se admiten `/formularioinfancias/` para el acceso público y `/casainfancias/`
para el interno. No cambia la carpeta `/home/rmdelfa/infancias/infancias`, el nombre del servicio
instalado ni los puertos. No alcanza con modificar la regla de Nginx: después de
actualizar el código en el servidor hay que recompilar y recopilar los estáticos:

```bash
cd /home/rmdelfa/infancias/infancias/frontend
npm run build
cd ../backend
../env/bin/python manage.py collectstatic --noinput
```

Django prioriza `frontend/dist/index.html` sobre una copia anterior en
`backend/templates/index.html`; no hace falta copiar el HTML a mano.
`FrontendStaticFilesMiddleware` sirve la compilación actual desde `frontend/dist`
bajo ambos prefijos y conserva los archivos anteriores en `backend/staticfiles`.
Esto evita devolver HTML nuevo cuyo JavaScript aún no fue copiado por
`collectstatic`. Reiniciar Gunicorn después de compilar para renovar su índice
de archivos. El HTML de las páginas se entrega sin caché.

Luego reiniciar el servicio Gunicorn existente (por ejemplo,
`gunicorn-infancias.service` si fue instalado con ese nombre) y actualizar las
reglas de Nginx que correspondan. El proxy público debe reenviar toda la ruta
`/formularioinfancias/` a `192.168.64.49:7451`, incluidos `assets/` y `api/`.
Puede conservar ese prefijo o traducirlo a `/casainfancias/` de forma uniforme.
Si hay Nginx delante del acceso interno, debe reenviar `/casainfancias/`,
incluidos sus estáticos y API. Con Gunicorn directamente
en el puerto 7451, Django recibe ambas rutas sin una regla de proxy adicional.
Los enlaces anteriores con `/infancias/` dejan
de ser las rutas de la aplicación; actualizar marcadores y enlaces compartidos.

### Si un archivo JavaScript devuelve 404

El HTML y sus archivos con hash deben pertenecer a la misma compilación. No copiar
solo `index.html`. Actualizar el código, ejecutar `npm run build`, recopilar los
estáticos y reiniciar `gunicorn-infancias`. Recargar la página para pedir el hash
nuevo; no reutilizar el nombre del archivo de una compilación anterior.

Si el archivo funciona al consultar directamente Gunicorn pero devuelve 404 por
HTTPS, revisar el proxy. La ubicación pública debe reenviar también `assets/`;
una regla global de Nginx para `.js` o `.css` no debe interceptarla. Por ejemplo,
dentro del bloque HTTPS existente, para traducir el prefijo público al interno:

```nginx
location ^~ /formularioinfancias/ {
    proxy_pass http://192.168.64.49:7451/casainfancias/;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Reemplazar la ubicación existente correspondiente, sin duplicarla ni modificar
los certificados u otras aplicaciones del servidor. Validar con `nginx -t` antes
de recargar Nginx. Esta configuración es una referencia; no se aplicó al proxy real.

## Antes de publicar

1. Ruta confirmada: `/home/rmdelfa/infancias/infancias`; usuario del servicio: `rmdelfa`.
2. HTTPS termina en el Nginx de **otro equipo**, que debe reenviar a
   `http://192.168.64.49:7451`, conservando `/formularioinfancias/`. Confirmar su IP de origen
   para reemplazar `REEMPLAZAR_IP_PROXY` en la configuración interna al habilitar el
   acceso público. Esto lo coordina el administrador del proxy; no bloquea las
   pruebas internas por IP. Solo se confía
   en `X-Forwarded-Proto: https` cuando procede de esa IP. No aceptar esta cabecera
   indiscriminadamente desde cualquier cliente de la red.
3. **Pendiente de seguridad:** el proyecto mantiene Django 5.1.7, fuera de soporte.
   Antes de exponerlo a Internet, actualizar a una versión soportada (por ejemplo,
   Django 5.2 LTS con el último parche), probar la aplicación y revisar las necesidades
   de esquema. Esta preparación no actualiza Django ni toca la base existente.
4. No publicar 7451 en Internet. HTTP no cifra documentos, datos de salud ni tokens.
   Limitarlo a la LAN/VPN y preferir HTTPS también allí cuando sea posible.
5. Confirmar acceso a MySQL y a las APIs externas desde el servidor. No copiar el
   entorno virtual local: recrearlo usando las dependencias del proyecto.

## Preparar el proyecto

Revisar primero la distribución con `cat /etc/os-release`. Los siguientes paquetes
son los habituales en Ubuntu/Debian; verificar permisos y versiones del servidor:

```bash
sudo apt update
sudo apt install python3-venv python3-dev build-essential pkg-config default-libmysqlclient-dev nginx
```

Usar una versión de Python compatible con todas las dependencias fijadas. Para
compilar el frontend, Vite requiere Node **20.19+ o 22.12+**; no asumir que el
paquete Node de la distribución cumple ese requisito.

Desde la raíz del proyecto en el servidor:

```bash
cd /home/rmdelfa/infancias/infancias
python3 -m venv env
env/bin/python -m pip install -r scripts/requirements.txt
env/bin/python -m pip check
cd frontend
npm ci
npm run build
cd ../backend
```

Conservar las variables de conexión y servicios en `backend/.env`, fuera de Git.
No agregar claves de APIs al frontend. Agregar/verificar en ese archivo:

```dotenv
DEBUG=False
ALLOWED_HOSTS=salud1.dyndns.org,192.168.64.49
CORS_ALLOWED_ORIGINS=
```

Estas variables son obligatorias: `settings.py` las lee sin valores por defecto.
Las rutas de estáticos se definen en `settings.py`: `frontend/dist` y
`backend/staticfiles` dentro del proyecto.

`DJANGO_SECRET_KEY` debe tener al menos 50 caracteres aleatorios, ser privada y no
empezar por `django-insecure-`. El comando `check --deploy` informa sobre claves inseguras.
Si se reemplaza una clave existente, se invalidan los tokens/sesiones anteriores.
El usuario del servicio necesita permiso para leer `.env`; restringir su acceso
(por ejemplo, modo 600 si es su propietario). No compartir su contenido.

Desde `backend`, después de completar `.env` y compilar:

```bash
../env/bin/python manage.py collectstatic --noinput
../env/bin/python manage.py check --deploy
../env/bin/gunicorn --check-config --config gunicorn.conf.py
```

HTTPS se gestiona en el proxy público; el servidor interno recibe HTTP.
La aplicación usa JWT por cabecera, sin autenticación por cookies. En producción,
frontend y API comparten origen y `CORS_ALLOWED_ORIGINS` puede quedar vacío.
Para desarrollo, incluir los orígenes del frontend con su protocolo y puerto.

## Servicio de Gunicorn

El archivo `scripts/infancias.service` ya usa la ruta y el usuario confirmados.
No ejecutar Gunicorn como root. Instalar una copia como
`/etc/systemd/system/infancias.service`:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now infancias
sudo systemctl status infancias --no-pager
sudo journalctl -u infancias -n 50 --no-pager
```

Gunicorn y `runserver` usan `core.settings`; las diferencias entre entornos se
definen en `backend/.env`. Si el servicio fija `DJANGO_SETTINGS_MODULE`, usar
`core.settings`. Dos procesos y cuatro hilos por proceso son un punto de partida:
ajustar `GUNICORN_WORKERS`/`GUNICORN_THREADS` en el servicio según memoria, CPU y
concurrencia. Los tiempos de espera deben evaluarse con las APIs reales.

## Nginx

1. Instalar `scripts/nginx-infancias.locations.conf` como
   `/etc/nginx/snippets/infancias.locations.conf`.
2. Reemplazar `REEMPLAZAR_IP_PROXY` por la IP de origen del proxy HTTPS. Instalar
   `scripts/nginx-infancias.internal.conf` como
   `/etc/nginx/sites-available/infancias-internal` y habilitarlo en `sites-enabled`
   si no existe ya. Comprobar que `192.168.64.49` pertenece al servidor y que el puerto
   7451 está disponible antes de activar este listener.
3. Pedir al administrador del **otro equipo** que agregue el contenido de
   `scripts/nginx-infancias.public.conf` al bloque `server` HTTPS existente de
   `salud1.dyndns.org`. Debe poder conectarse a `192.168.64.49:7451`. Conservar el
   certificado y las otras aplicaciones del dominio; no sustituir el virtual host
   completo. El tráfico HTTP público debe redirigirse a HTTPS en ese proxy.
4. Validar antes de recargar:

   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

Las plantillas conservan `/formularioinfancias/` hasta Gunicorn; la traducción
explícita a `/casainfancias/` del ejemplo anterior también está admitida.
El middleware de WhiteNoise sirve los estáticos bajo ambos prefijos.
Nginx admite cuerpos de hasta 40 MB en total; revisar este límite si se necesitan
varios adjuntos grandes. No se agrega ningún directorio de archivos privados como
contenido público. No se registran accesos de esta ubicación para evitar guardar
documentos y otros datos de consulta en logs; restringir igualmente los logs de errores.

## Comprobaciones y próximas actualizaciones

```bash
curl -I http://192.168.64.49:7451/
curl -I http://192.168.64.49:7451/casainfancias/buscar
curl -I https://salud1.dyndns.org/formularioinfancias/login
```

La primera respuesta debe redirigir a `/formularioinfancias/buscar`; las otras deben devolver HTML
con estado 200. En un navegador, probar el acceso público y recargar una ruta,
comprobar logo/estilos y verificar que las consultas van a `/formularioinfancias/api/`
en el acceso público y a `/casainfancias/api/` en el interno, siempre en el mismo origen. Probar autenticación y servicios con cuentas/datos de prueba autorizados.
No asumir que una página que carga implica que MySQL, LDAP, correo y las APIs funcionan.

En cada actualización: conservar una copia de la versión anterior, instalar dependencias,
compilar, ejecutar `collectstatic`, comprobar la configuración y reiniciar `infancias`.
Las modificaciones de esquema se coordinan por separado; no ejecutar migraciones
automáticamente. Conservar los archivos estáticos de la versión anterior hasta que
los navegadores activos dejen de necesitarlos.

Referencias: [Gunicorn](https://gunicorn.org/reference/settings/),
[WhiteNoise](https://whitenoise.readthedocs.io/en/stable/django.html),
[versiones soportadas de Django](https://www.djangoproject.com/download/).
