import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))
const cacheDir = await mkdtemp(join(tmpdir(), 'infancias-infraestructura-test-'))
const server = await createServer({
  configFile: false, root, cacheDir, logLevel: 'silent',
  resolve: { alias: { '@': `${root}src` } },
  server: { middlewareMode: true, hmr: false, watch: null },
})
after(async () => {
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
})
const session = await server.ssrLoadModule('/src/common/session/index.ts')
const { http } = await server.ssrLoadModule('/src/common/api/index.ts')
const { getArchivoById } = await server.ssrLoadModule('/src/features/solicitud/Archivo/api.ts')
const { loginUser } = await server.ssrLoadModule('/src/features/usuario/Login/api.ts')
const { getSolicitudErrorMessage } = await server.ssrLoadModule('/src/features/solicitud/utils.ts')
const { getApiErrorMessage } = await server.ssrLoadModule('/src/common/utils/index.ts')

function almacenamiento(t, inicial = {}) {
  const anterior = globalThis.localStorage
  const datos = new Map(Object.entries(inicial))
  globalThis.localStorage = {
    getItem: (key) => datos.get(key) ?? null,
    setItem: (key, value) => datos.set(key, String(value)),
    removeItem: (key) => datos.delete(key),
  }
  t.after(() => {
    if (anterior === undefined) delete globalThis.localStorage
    else globalThis.localStorage = anterior
  })
  return datos
}

test('la sesión conserva las claves existentes y cerrar sesión no borra otros datos', (t) => {
  const tokens = { access: 'acceso-local', refresh: 'renovacion-local' }
  const datos = almacenamiento(t, { tokens: JSON.stringify(tokens), username: 'Prueba', preferencia: 'conservar' })
  assert.deepEqual(session.readStoredTokens(), tokens)
  assert.equal(session.readStoredUsername(), 'Prueba')
  session.storeTokens({ ...tokens, access: 'nuevo-acceso' })
  assert.equal(JSON.parse(datos.get('tokens')).refresh, tokens.refresh)
  session.storeUsername('Otro usuario')
  assert.equal(session.readStoredUsername(), 'Otro usuario')
  session.clearSession()
  assert.deepEqual([...datos], [['preferencia', 'conservar']])
})

test('una sesión dañada no impide iniciar la aplicación', (t) => {
  const datos = almacenamiento(t, { tokens: '{incompleto' })
  assert.equal(session.readStoredTokens(), null)
  assert.equal(datos.has('tokens'), false)
  datos.set('tokens', 'null')
  assert.equal(session.readStoredTokens(), null)
  datos.set('tokens', JSON.stringify({ access: 123, refresh: 'prueba' }))
  assert.equal(session.readStoredTokens(), null)
})

test('HTTP usa la sesión compartida y descargar devuelve un Blob sin filtrar Axios', async (t) => {
  almacenamiento(t)
  session.storeTokens({ access: 'acceso-de-prueba', refresh: 'renovacion-de-prueba' })
  const adapter = http.defaults.adapter
  t.after(() => { http.defaults.adapter = adapter })
  const archivo = new Blob(['contenido de prueba'], { type: 'text/plain' })
  let capturada
  http.defaults.adapter = async (config) => {
    capturada = config
    return { data: archivo, status: 200, statusText: 'OK', headers: {}, config }
  }
  assert.equal(await getArchivoById(7), archivo)
  assert.equal(capturada.url, 'solicitud/archivo/7/descargar/')
  assert.equal(capturada.responseType, 'blob')
  assert.equal(capturada.headers.Authorization, 'Bearer acceso-de-prueba')
})

test('la API de ingreso conserva endpoint, credenciales y respuesta', async (t) => {
  almacenamiento(t)
  const adapter = http.defaults.adapter
  t.after(() => { http.defaults.adapter = adapter })
  const tokens = { access: 'acceso-de-prueba', refresh: 'renovacion-de-prueba' }
  http.defaults.adapter = async (config) => {
    assert.equal(config.url, 'token/')
    assert.equal(config.method, 'post')
    assert.deepEqual(JSON.parse(config.data), { username: 'Prueba', password: 'clave-local' })
    return { data: tokens, status: 200, statusText: 'OK', headers: {}, config }
  }
  assert.deepEqual(await loginUser('Prueba', 'clave-local'), tokens)
})

test('los errores de solicitud conservan contexto y las consultas genéricas usan su mensaje', () => {
  const error = { response: { data: { adolescentes: [{ dni: ['Documento inválido.'] }] } } }
  assert.equal(getSolicitudErrorMessage(error, 'No disponible'), 'Adolescente 1 · DNI: Documento inválido.')
  assert.equal(getApiErrorMessage({ response: { data: { detail: 'Sin permiso.' } } }, 'No disponible'), 'Sin permiso.')
  assert.equal(getApiErrorMessage(new Error('Página inválida.'), 'No disponible'), 'Página inválida.')
  assert.equal(getApiErrorMessage(null, 'No disponible'), 'No disponible')
})
