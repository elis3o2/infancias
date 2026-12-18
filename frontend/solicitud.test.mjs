import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let server
let rutas
let admision
let creacion
let validacion
let personas
let archivos
let http
let adapterAnterior
const storageAnterior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')

before(async () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  })
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  const root = '/src/features/solicitud'
  rutas = await server.ssrLoadModule(`${root}/api.ts`)
  admision = await server.ssrLoadModule(`${root}/Admision/api.ts`)
  creacion = await server.ssrLoadModule(`${root}/Creacion/api.ts`)
  validacion = await server.ssrLoadModule(`${root}/Validacion/utils.ts`)
  personas = await server.ssrLoadModule(`${root}/Personas/utils.ts`)
  archivos = await server.ssrLoadModule(`${root}/Archivo/utils.ts`)
  ;({ http } = await server.ssrLoadModule('/src/common/api/index.ts'))
  adapterAnterior = http.defaults.adapter
})

after(async () => {
  if (http) http.defaults.adapter = adapterAnterior
  await server?.close()
  if (storageAnterior) Object.defineProperty(globalThis, 'localStorage', storageAnterior)
  else delete globalThis.localStorage
})

const persona = {
  nombre: ' Ana ', apellido: ' Prueba ', dni: '11111111', sexo: 'F', fecha_nacimiento: '2010-01-01',
  hc: 10, hcf: 100, telefono: null, domicilio: null, vinculo: { id: 2, nombre: 'Madre' }, legajo: null,
}

function capturarPeticiones() {
  const peticiones = []
  http.defaults.adapter = async config => {
    peticiones.push(config)
    return { data: { id: 7 }, status: 200, statusText: 'OK', headers: {}, config }
  }
  return peticiones
}

test('las altas de admisión incluyen el ID entre barras en la URL', async () => {
  const peticiones = capturarPeticiones()
  const datos = { id_adolescente: 3, persona, id_vinculo: 2 }
  assert.deepEqual(await admision.agregarFamiliarSolicitud(7, datos), { id: 7 })
  assert.deepEqual(await admision.agregarAdolescenteSolicitud(7, datos), { id: 7 })
  assert.deepEqual(peticiones.map(p => p.url), [
    'solicitud/solicitud/7/familiares/', 'solicitud/solicitud/7/adolescentes/',
  ])
  assert.ok(peticiones.every(p => p.method === 'post'))
  assert.deepEqual(JSON.parse(peticiones[0].data), datos)
})

test('la creación conserva el contrato multipart y normaliza el contacto', async () => {
  const peticiones = capturarPeticiones()
  const datos = {
    adolescentes: [{ id_temp: 'a' }], relaciones_adolescentes: [], id_institucion: 9,
    correo: ' correo@example.com ', telefono: ' 3410000000 ', id_motivo: 1, descripcion: ' Descripción ', archivos: [],
  }
  await creacion.postSolicitud(datos)
  assert.equal(peticiones[0].url, 'solicitud/solicitud/')
  const form = peticiones[0].data
  assert.ok(form instanceof FormData)
  assert.equal(form.get('id_institucion'), '9')
  assert.equal(form.get('institucion'), null)
  assert.equal(form.get('correo'), 'correo@example.com')
  assert.equal(form.get('telefono'), '3410000000')
  assert.equal(form.get('descripcion'), 'Descripción')
  assert.deepEqual(JSON.parse(form.get('adolescentes')), datos.adolescentes)
  const { id_institucion, ...nueva } = datos
  await creacion.postSolicitud({ ...nueva, institucion: { nombre: 'Escuela', id_tipo: 1 } })
  assert.equal(peticiones[1].data.get('id_institucion'), null)
  assert.equal(JSON.parse(peticiones[1].data.get('institucion')).nombre, 'Escuela')
})

test('las rutas conservan el regreso al historial y descartan destinos ajenos', () => {
  assert.equal(rutas.getDetalleSolicitudUrl(7), '/validar/7')
  assert.equal(rutas.getRegresoSolicitudUrl('/historial/1?dni=11111111&page=2'), '/historial/1?dni=11111111&page=2')
  for (const destino of [undefined, null, 1, 'https://example.com', '//example.com', '/historial/1/otro']) {
    assert.equal(rutas.getRegresoSolicitudUrl(destino), rutas.getListadoSolicitudesUrl())
  }
})

test('la consulta progresiva agrupa identidades y al continuar pide solo pendientes', async () => {
  const identidades = {
    adolescentes: [{ id: 1, dni: '11111111', sexo: 'F' }],
    familiares: [{ id: 2, dni: '11111111', sexo: 'F' }, { id: 3, dni: '22222222', sexo: 'M' }],
  }
  const llamadas = []
  const publicaciones = []
  const consultar = async (adolescentes, familiares) => {
    llamadas.push({ adolescentes, familiares })
    return { adolescentes, familiares, hcf: [] }
  }
  const primera = await validacion.consultarPorEtapas(identidades, null, data => publicaciones.push(data), undefined, consultar)
  assert.equal(llamadas.length, 2)
  assert.equal(llamadas[0].adolescentes[0].id, 1)
  assert.equal(llamadas[0].familiares[0].id, 2)
  assert.equal(publicaciones[0].familiares.length, 1)
  assert.equal(primera.familiares.length, 2)
  llamadas.length = 0
  await validacion.consultarPorEtapas(identidades, publicaciones[0], () => {}, undefined, consultar)
  assert.deepEqual(llamadas, [{ adolescentes: [], familiares: [identidades.familiares[1]] }])
})

test('una consulta incompleta o cancelada no publica datos nuevos', async () => {
  const identidades = { adolescentes: [{ id: 1, dni: '11111111', sexo: 'F' }], familiares: [] }
  const publicaciones = []
  await assert.rejects(validacion.consultarPorEtapas(identidades, null, data => publicaciones.push(data), undefined,
    async () => ({ adolescentes: [], familiares: [], hcf: [] })), /respuesta incompleta/)
  const controller = new AbortController()
  await assert.rejects(validacion.consultarPorEtapas(identidades, null, data => publicaciones.push(data), controller.signal,
    async () => { controller.abort(); return { ...identidades, hcf: [] } }), { name: 'AbortError' })
  assert.deepEqual(publicaciones, [])
})

test('validar conserva los vínculos y no reenvía un legajo ya registrado', () => {
  const solicitud = { adolescentes: [{ id: 1, nombre: 'Ana', apellido: 'Prueba' }] }
  const revisiones = { 1: {
    estado: 'confirmado', persona: { ...persona, legajo: { id_insert: 100, carpeta_id: 200 } }, legajoRegistrado: true,
    familiares: [{ estado: 'confirmado', original: { id: 2 }, persona: { ...persona, dni: '22222222' } }],
  } }
  const copia = structuredClone(revisiones)
  const payload = validacion.crearPayloadValidacion(solicitud, revisiones, ' Confirmada ')
  assert.equal(payload.descripcion_extra, 'Confirmada')
  assert.equal(payload.adolescentes[0].legajo, null)
  assert.equal(payload.adolescentes[0].persona.nombre, 'Ana')
  assert.equal(payload.adolescentes[0].familiares[0].id, 2)
  assert.equal(payload.adolescentes[0].familiares[0].id_vinculo, 2)
  assert.deepEqual(revisiones, copia)
  revisiones[1].familiares.push(revisiones[1].familiares[0])
  assert.throws(() => validacion.crearPayloadValidacion(solicitud, revisiones, ''), /familiar repetido/)
  revisiones[1].estado = null
  assert.throws(() => validacion.crearPayloadValidacion(solicitud, revisiones, ''), /Confirmá los datos/)
})

test('un familiar de historia clínica conserva salud y evita asociaciones duplicadas', () => {
  const integrante = {
    DNI: '22222222', sexo: 'F', nombre: ' Madre ', apellido: ' Prueba ', fechaNacimiento: '1980-01-01',
    numeroHCI: 20, hcf: 100, flag_discapacidades: 1, flag_violencias: 0,
  }
  const familiar = validacion.familiarDesdeHistoria(integrante, persona.vinculo)
  assert.equal(familiar.nombre, 'Madre')
  assert.equal(familiar.hc, 20)
  assert.equal(familiar.discapacidades, true)
  assert.equal(familiar.violencias, false)
  const revision = { persona, familiares: [{ persona: familiar }] }
  assert.equal(validacion.puedeAgregarFamiliar({ id: 1, ...persona }, revision, familiar), false)
  assert.throws(() => validacion.familiarDesdeHistoria(integrante, null), /vínculo/)
})

test('el detalle combina familiares sin duplicados y conserva datos sin adolescente', () => {
  const familiar = { id: 2, adolescente: 1 }
  const agregado = { id: 3, adolescente: 1 }
  const suelto = { id: 4, adolescente: null }
  const adolescente = { id: 1, familiares: [familiar], referencias_instituciones: [] }
  assert.deepEqual(personas.familiaresDelAdolescente(adolescente, [familiar, agregado, suelto]), [familiar, agregado])
  const datos = personas.datosSinAdolescente({ adolescentes: [adolescente], familiares: [familiar, agregado, suelto], familiares_validados: [] })
  assert.deepEqual(datos.familiares, [suelto])
})

test('los adjuntos conservan formatos y límites de carga', () => {
  assert.equal(archivos.MAX_ARCHIVOS, 5)
  assert.equal(archivos.MAX_TAMANO_ARCHIVO, 10 * 1024 * 1024)
  assert.equal(archivos.MAX_TAMANO_TOTAL, 30 * 1024 * 1024)
  assert.equal(archivos.formatBytes(1024), '1 KB')
  assert.equal(archivos.formatBytes(1024 * 1024), '1.0 MB')
  assert.equal(archivos.esArchivoAdmitido({ name: 'INFORME.PDF', type: '' }), true)
  assert.equal(archivos.esArchivoAdmitido({ name: 'archivo.exe', type: 'application/octet-stream' }), false)
  assert.equal(archivos.shortMime('application/pdf'), 'PDF')
})
