# Organización del frontend

La organización sigue el criterio de Parnas: cada módulo es dueño de una decisión
que puede cambiar y la oculta detrás de una interfaz pública. Se toma como
referencia el frontend de turnos (`/home/imusaprueba/mensajes/frontend`).

## Responsabilidades

| Área | Decisiones que encapsula |
| --- | --- |
| `common/api` | Transporte HTTP, URL base, autorización, renovación del token y reintentos. |
| `common/session` | Claves, serialización y recuperación de la sesión en el navegador. |
| `common/context` | Estado de autenticación y su acceso desde React. |
| `common/components`, `common/layouts`, `common/utils` | Presentación compartida, navegación, fechas y lectura genérica de errores. |
| `domicilio/Domicilio` | Captura, selección y edición de domicilios. |
| `domicilio/Ubicacion` | Provincias, departamentos y su selección dependiente. |
| `domicilio/Institucion` | Catálogo y formularios de instituciones. |
| `domicilio/Geolocalizacion` | Consulta de direcciones y representación cartográfica. Leaflet se carga al mostrar un mapa. |
| `persona/Consulta` | Consultas de identidad y sus contratos externos. |
| `persona/Salud` | Normalización de salud, consulta progresiva de historias clínicas y presentación de resultados. |
| `persona/Historial` | Búsqueda, paginación y detalle del historial de un niño. |
| `persona/Adolescente`, `Familiar`, `Persona`, `Formulario`, `Validacion`, `Vinculo` | Formularios y reglas reutilizables de personas. |
| `solicitud/Creacion` | Estado del formulario público, grupos de adolescentes, familiares y referencias, validación previa y envío multipart. |
| `solicitud/Listado`, `Detalle` | Carga y presentación de solicitudes y selección de la vista según su estado. |
| `solicitud/Validacion` | Revisión de identidades, consultas progresivas y confirmación o rechazo. |
| `solicitud/Admision` | Incorporación de personas a solicitudes validadas y derivación. |
| `solicitud/Comentarios` | Alta y edición de comentarios según los permisos recibidos. |
| `solicitud/Archivo`, `Contacto`, `Motivo`, `Equipo`, `Legajos`, `Personas` | Adjuntos, contacto, catálogos y presentación compartida de la solicitud. |
| `reportes/Solicitudes` | Filtros, consulta, indicadores y paginación de reportes. |
| `usuario/Login` | Credenciales, petición de ingreso y navegación posterior. |

Las integraciones que antes estaban en `api_externa` pertenecen a la funcionalidad
que las necesita: identidad y salud en `persona`, geolocalización en `domicilio`.
La ubicación no depende del prefijo de la URL del backend.

Las secciones que coordinan adolescentes, familiares y referencias pertenecen a
`solicitud/Creacion`. Los formularios reutilizables de personas e instituciones no
dependen de páginas ni del flujo de creación de solicitudes.

## Estructura e interfaces

```text
src/
  common/
    api/ context/ session/ components/ layouts/ utils/
  features/<dominio>/
    index.ts
    types.ts                 # Contratos compartidos por varias funcionalidades
    <Funcionalidad>/
      index.ts               # Solo si tiene consumidores externos
      api.ts                 # URLs, parámetros y adaptación de respuestas
      types.ts               # Contratos exclusivos, cuando hacen falta
      useFuncionalidad.ts    # Estado, efectos y coordinación
      Pantalla.tsx
      utils.ts
  pages/                     # Entradas simples que componen las pantallas
  routes/                    # Rutas, carga diferida y protección de acceso
```

No se crean archivos vacíos para completar un patrón. Los tipos de props locales
pueden permanecer junto al componente. Los contratos y conversiones que comparten
varias funcionalidades de un dominio permanecen en su raíz.

- Cada `index.ts` declara exportaciones explícitas, con `export type` para tipos.
  No contiene lógica ni usa `export *`.
- Dentro de la misma funcionalidad se importan archivos directamente con rutas
  relativas. Los archivos compartidos de la raíz del dominio también se consumen
  directamente desde sus módulos.
- Entre funcionalidades hermanas se utiliza el índice de la funcionalidad.
- Entre dominios se utiliza `@/features/<dominio>`.
- Un archivo interno nunca importa su propio índice ni el índice de su dominio.
- Las llamadas HTTP quedan en `api.ts`, que utiliza `http` de `@/common/api`.
  Las descargas devuelven `Blob`; las vistas no conocen respuestas de Axios.
- `common` no depende de funcionalidades. La interpretación de errores HTTP es
  genérica; las etiquetas de campos de solicitudes se aportan desde ese dominio.
- El almacenamiento del navegador se accede a través de `@/common/session`.

```ts
// Dentro de una funcionalidad
import { getSolicitudById } from './api'
import type { SolicitudDetalle } from '../types'

// Funcionalidad hermana
import { ComentariosSolicitud } from '../Comentarios'

// Otro dominio
import { FamiliarForm } from '@/features/persona'
import type { DomicilioFormData } from '@/features/domicilio'
```

## Verificación

La densidad visual se define en `src/theme.ts`: controles pequeños, escala de
espaciado de 6 px y tipografía compacta. En dispositivos táctiles se conservan
áreas de interacción amplias. Los formularios usan `FormGrid` de
`@/common/components` para distribuir sus campos según el ancho de su contenedor,
incluidas las tarjetas anidadas. La navegación lateral se superpone al contenido
por debajo de 1200 px; los mapas ajustan su altura a la del área visible.

```sh
npm test
npm run lint
npm run build
```

`npm test` ejecuta las pruebas funcionales existentes y las de arquitectura. Estas
últimas detectan imports que evitan interfaces públicas, dependencias de `common`
hacia funcionalidades, dependencias de funcionalidades hacia páginas, ciclos de
ejecución, llamadas HTTP fuera de las APIs y lógica de hooks dentro de páginas.
Los imports exclusivamente de tipos no forman parte del grafo de ejecución.

Las pruebas funcionales pueden acceder a archivos internos para verificar reglas
concretas sin convertirlas en parte de la interfaz pública de producción.

Vite (desarrollo y compilación) y Django usan únicamente `/formularioinfancias/`,
tanto en el acceso público como interno. El proxy conserva ese prefijo.
En desarrollo se accede a `http://localhost:5173/formularioinfancias/`.
El navegador solicita la API al mismo origen, en `/formularioinfancias/api/`,
y Vite reenvía las peticiones al backend conservando el prefijo. El destino se
configura con `API_PROXY_TARGET` en `frontend/.env` y, por defecto, es
`http://127.0.0.1:8000`. Django redirige la raíz directamente a
`/formularioinfancias/buscar`. Se mantienen las rutas
`/buscar`, `/login`, `/solicitud`, `/validar/:id`, `/historial`, `/historial/:id`
y `/reportes`.
