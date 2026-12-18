import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { createElement, useContext } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let storage
let permisosSolicitud
let hasGroup
let AuthContext
let AuthProvider
const cache = new Map()
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')

before(async () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => cache.get(key) ?? null,
      setItem: (key, value) => cache.set(key, String(value)),
      removeItem: (key) => cache.delete(key),
    },
  })
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom',
  })
  storage = await server.ssrLoadModule('/src/common/session/storage.ts')
  ;({ permisosSolicitud } = await server.ssrLoadModule('/src/features/solicitud/permissions.ts'))
  ;({ hasGroup } = await server.ssrLoadModule('/src/common/utils/permissions.ts'))
  ;({ AuthContext } = await server.ssrLoadModule('/src/common/context/AuthContext.tsx'))
  ;({ AuthProvider } = await server.ssrLoadModule('/src/common/context/AuthProvider.tsx'))
})
beforeEach(() => cache.clear())
after(async () => {
  await server?.close()
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
  else delete globalThis.localStorage
})

const login = {
  access: 'access', refresh: 'refresh', user_id: 10, username: 'Profesional', equipo_id: 8,
  groups: [{ id: 1, name: 'entrada' }, { id: 2, name: 'admision' }],
}

function leerContexto() {
  let sesion
  function Consumidor() {
    sesion = useContext(AuthContext)
    return null
  }
  renderToStaticMarkup(createElement(AuthProvider, null, createElement(Consumidor)))
  return sesion
}

test('AuthContext restaura usuario, equipo y grupos después de recargar', () => {
  storage.storeSession(login)
  const sesion = leerContexto()
  assert.equal(sesion.userId, login.user_id)
  assert.equal(sesion.equipoId, login.equipo_id)
  assert.equal(sesion.username, login.username)
  assert.deepEqual(sesion.groups, login.groups)
  assert.deepEqual(sesion.authTokens, { access: login.access, refresh: login.refresh })
  assert.equal(hasGroup(sesion.groups, 'entrada'), true)
  assert.equal(hasGroup(sesion.groups, 'otro'), false)
  assert.equal(hasGroup(null, 'entrada'), false)
})

test('initializeAuth reemplaza todos los datos de la cuenta anterior y logout limpia la caché', () => {
  const sesion = leerContexto()
  sesion.initializeAuth(login)
  const primera = leerContexto()
  assert.deepEqual(primera.groups, login.groups)
  primera.initializeAuth({ ...login, user_id: 20, username: 'Otra', equipo_id: null, groups: [] })
  const segunda = leerContexto()
  assert.equal(segunda.userId, 20)
  assert.equal(segunda.username, 'Otra')
  assert.equal(segunda.equipoId, null)
  assert.deepEqual(segunda.groups, [])
  segunda.logout()
  assert.equal(cache.size, 0)
  assert.deepEqual(storage.readStoredSession(), { authTokens: null, usuario: null })
})

test('renovar el token conserva la información del usuario y los grupos', () => {
  storage.storeSession(login)
  storage.storeTokens({ access: 'renovado', refresh: login.refresh })
  assert.equal(leerContexto().authTokens.access, 'renovado')
  assert.deepEqual(leerContexto().groups, login.groups)
})

test('sesiones antiguas, incompletas o corruptas requieren volver a ingresar', () => {
  for (const usuario of [null, '{', JSON.stringify({ ...login, groups: ['entrada'] }),
    JSON.stringify({ ...login, equipo_id: undefined }), JSON.stringify({ ...login, user_id: null })]) {
    cache.clear()
    storage.storeTokens({ access: 'viejo', refresh: 'viejo' })
    cache.set('username', 'Anterior')
    if (usuario !== null) cache.set('usuario', usuario)
    const sesion = leerContexto()
    assert.equal(sesion.authTokens, null)
    assert.deepEqual(sesion.groups, [])
    assert.equal(cache.size, 0)
  }
  for (const tokens of ['null', '{', '[]', '{"access":"","refresh":""}']) {
    storage.storeSession(login)
    cache.set('tokens', tokens)
    assert.equal(leerContexto().authTokens, null)
    assert.equal(cache.size, 0)
  }
})

test('el login rechaza datos sin permisos válidos antes de guardarlos', () => {
  for (const datos of [{ ...login, groups: undefined }, { ...login, user_id: null },
    { ...login, equipo_id: '8' }, { ...login, groups: [{ id: 1, name: null }] }]) {
    assert.throws(() => storage.storeSession(datos), /datos del usuario/)
    assert.equal(cache.size, 0)
  }
})

test('la matriz de permisos combina autenticación, grupo, equipo y estado', () => {
  for (const groups of [[], [login.groups[0]], [login.groups[1]], login.groups, [{ id: 3, name: 'otro' }]]) {
    for (const [validado, rechazado] of [[false, false], [true, false], [false, true], [true, true]]) {
      for (const equipoId of [8, 9, null]) {
        for (const autenticado of [true, false]) {
          const sesion = {
            authTokens: autenticado ? { access: 'access', refresh: 'refresh' } : null,
            userId: autenticado ? 10 : null, equipoId, groups,
          }
          const solicitud = { equipo: { id: 8 }, validado, rechazado }
          const permisos = permisosSolicitud(solicitud, sesion)
          const habilitada = autenticado && equipoId === 8 && !rechazado
          const entrada = groups.some(({ name }) => name === 'entrada')
          const admision = groups.some(({ name }) => name === 'admision')
          assert.deepEqual(permisos, {
            puedeValidar: habilitada && !validado && entrada,
            puedeComentar: habilitada && validado && admision,
            puedeDerivar: habilitada && validado && admision,
            puedeAgregarPersonas: habilitada && validado && (entrada || admision),
            puedeOperar: habilitada && (validado ? entrada || admision : entrada),
          })
        }
      }
    }
  }
})

test('el cambio de equipo o estado recalcula las acciones sin indicadores del backend', () => {
  storage.storeSession(login)
  const sesion = leerContexto()
  const solicitud = { equipo: { id: 8 }, validado: false, rechazado: false }
  assert.equal(permisosSolicitud(solicitud, sesion).puedeValidar, true)
  assert.equal(permisosSolicitud({ ...solicitud, validado: true }, sesion).puedeComentar, true)
  assert.equal(permisosSolicitud({ ...solicitud, validado: true, equipo: { id: 9 } }, sesion).puedeOperar, false)
  // El backend compara también los equipos nulos por igualdad.
  assert.equal(permisosSolicitud({ ...solicitud, equipo: null }, { ...sesion, equipoId: null }).puedeValidar, true)
})
