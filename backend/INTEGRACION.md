# API de integración de personas y solicitudes

Dos endpoints de lectura con `X-API-Key`, sin login, sesión ni usuario asociado.
Se consultan exclusivamente las tablas locales. No se invocan Ciudadano, RENAPER,
Digitalización ni Historia Clínica, ni se crean o actualizan registros.

## Configuración

Agregar en el entorno del backend o en `backend/.env`:

```dotenv
INTEGRACION_API_KEY=<clave-aleatoria-del-servicio>
INTEGRACION_ARCHIVO_TTL=900
TRUST_PROXY_HTTPS=False
```

Generar una clave para el entorno con `python -c "import secrets; print(secrets.token_urlsafe(32))"`.
Guardar esa clave en el servidor y en el cliente de integración. No se incluye
ninguna clave real en el código. Reiniciar los procesos del backend luego de
configurarla o rotarla. Sin `INTEGRACION_API_KEY`, ambos endpoints rechazan el acceso.
Esta credencial permite leer el historial de todos los equipos.

No requiere migraciones ni nuevas dependencias. Las tablas existentes mantienen
su configuración `managed = False`.

## Consultar por sexo y documento

```http
GET /formularioinfancias/api/integracion/persona/?sexo=M&documento=001234567
X-API-Key: <clave-del-servicio>
```

Usa el prefijo actual del proyecto: `/formularioinfancias/api/`.
Acepta HTTP y HTTPS. HTTP transmite la clave y los datos sin cifrado; para una
conexión fuera de una red protegida, usar HTTPS también para esta consulta.

`documento` es texto de 1 a 10 dígitos, sin puntos; conserva los ceros iniciales.
`sexo` admite `M`, `F` o `X`, normalizando minúsculas a mayúsculas.

Ejemplo ilustrativo de respuesta `200`:

```json
{
  "persona": {
    "nombre": "Nombre",
    "apellido": "Apellido",
    "fecha_nacimiento": "2010-01-02",
    "relaciones": [
      {
        "persona": {
          "nombre": "Nombre familiar",
          "apellido": "Apellido familiar",
          "fecha_nacimiento": "1980-03-04"
        },
        "vinculo": {"id": 1, "nombre": "Madre"}
      }
    ]
  },
  "solicitudes": [
    {
      "fecha_ingreso": "2026-12-01T10:00:00",
      "motivo": "Consulta",
      "descripcion": "Descripción de la solicitud",
      "comentarios": [
        {
          "comentario": "Seguimiento",
          "fecha_hora_creacion": "2026-12-01T11:00:00",
          "fecha_hora_ultmod": "2026-12-01T12:00:00"
        }
      ],
      "equipo": {"id": 1, "nombre": "Equipo"},
      "archivos": [
        {
          "nombre": "informe.pdf",
          "tipo": "application/pdf",
          "tamaño": 12500,
          "code": 42,
          "hash": "<identificador-firmado-devuelto-por-la-API>"
        }
      ]
    }
  ]
}
```

- `persona` solo procede de `persona`. Si no existe, vale `null`; las solicitudes
  coincidentes se devuelven igualmente. Sin coincidencias: `{"persona": null, "solicitudes": []}`.
- `relaciones` solo procede de `relacion`, en ambos sentidos. La persona relacionada
  lleva sus tres datos básicos, sin expandir recursivamente su historial.
  Se devuelve el vínculo almacenado, igual que en el frontend, sin inventar un vínculo inverso.
- Se incluyen solicitudes donde la identidad aparece en `adolescente`,
  sin duplicarlas, de cualquier equipo y estado, incluidas las rechazadas.
  La identidad de la persona vinculada prevalece sobre la declarada en el formulario;
  cuando no existe vínculo, se usan el DNI y sexo declarados para localizar solicitudes.
- `fecha_ingreso` corresponde a `fecha_hora_entrada`; es `null` si todavía no ingresó.
  Las fechas conservan la configuración existente del proyecto: hora local de Buenos Aires,
  sin sufijo UTC. Las solicitudes se ordenan por creación descendente.
- Los comentarios incluyen texto y fechas, sin datos de acceso del usuario interno.
- Los archivos incluyen nombre, MIME, tamaño en bytes, `code` numérico (ID existente)
  y `hash` de descarga. No incluyen contenido ni base64. El tamaño se calcula en SQL
  y el contenido binario no se transfiere a Python durante el listado.

## Descargar el archivo completo

```http
GET https://<servidor>/formularioinfancias/api/integracion/archivos/<hash>/
X-API-Key: <clave-del-servicio>
```

Usar el `hash` recibido, codificado como segmento de URL. La respuesta contiene
el archivo binario, su `Content-Type` y `Content-Disposition: attachment` con el
nombre del archivo. El frontend puede solicitarlo como `blob`, igual que su
descarga actual, enviando la cabecera de API key desde el cliente autorizado.

`hash` es un identificador firmado con vencimiento (Django signing), no un checksum
del contenido. No existe un campo hash en la tabla actual; este mecanismo evita
modificarla. Vincula el archivo con su solicitud y vence a los 900 segundos por defecto.
Si vence, volver a consultar la persona para obtener uno nuevo. `code` no sirve
para descargar por este endpoint. La API key sigue siendo obligatoria.

El backend rechaza las descargas HTTP con `403`. Si TLS termina en un proxy inverso,
configurar `TRUST_PROXY_HTTPS=True` **solo** cuando ese proxy sobrescribe
`X-Forwarded-Proto` y el backend únicamente recibe conexiones de ese proxy.
El certificado TLS y la configuración del proxy corresponden al despliegue.

## Estados y caché

| Estado | Significado |
| --- | --- |
| 200 | Consulta válida, incluso sin coincidencias, o archivo descargado |
| 400 | Documento o sexo ausente/inválido |
| 401 | API key ausente, inválida o sin configurar |
| 403 | Descarga solicitada por HTTP |
| 404 | Hash inválido/vencido, archivo eliminado o cambiado de solicitud |
| 405 | Método de escritura no permitido |

Se envía `Cache-Control: private, no-store` en ambas APIs, incluidos sus errores.
La clave se acepta únicamente en `X-API-Key`, nunca como parámetro de URL.

## Verificación local

Desde `backend/`, con las dependencias del proyecto instaladas:

```sh
python manage.py test src.apps.integracion --settings=core.test_settings
```

Las pruebas utilizan SQLite en memoria y crean temporalmente las tablas legacy.
No necesitan credenciales de producción ni llaman a servicios externos.
Cubren identidad local, persona ausente, ambos sentidos de relaciones, solicitudes
de adolescentes/familiares, duplicados, parámetros, API key, HTTPS, vencimiento,
descarga binaria y consultas sin traer los blobs al listar.

La ejecución local no sustituye la comprobación del despliegue con MySQL y el proxy TLS reales.
