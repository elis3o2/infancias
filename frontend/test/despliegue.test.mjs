import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))

test('navegación, API y salida de sesión conservan el prefijo de entrada', async (t) => {
  for (const base of ['/casainfancias/', '/formularioinfancias/']) {
    await t.test(base, async (t) => {
      const cacheDir = await mkdtemp(join(tmpdir(), 'infancias-despliegue-'))
      const previousWindow = globalThis.window
      const previousStorage = globalThis.localStorage
      const datos = new Map([['tokens', JSON.stringify({ access: 'vencido', refresh: 'invalido' })]])
      globalThis.window = { location: { pathname: `${base}validar/7`, href: '' } }
      globalThis.localStorage = {
        getItem: (key) => datos.get(key) ?? null,
        setItem: (key, value) => datos.set(key, value),
        removeItem: (key) => datos.delete(key),
      }
      const server = await createServer({
        configFile: false, root, cacheDir, logLevel: 'silent',
        define: { 'import.meta.env.PROD': true, 'import.meta.env.BASE_URL': JSON.stringify('/formularioinfancias/') },
        resolve: { alias: { '@': `${root}src` } },
        server: { middlewareMode: true, hmr: false, watch: null },
      })
      t.after(async () => {
        globalThis.window = previousWindow
        globalThis.localStorage = previousStorage
        await server.close()
        await rm(cacheDir, { recursive: true, force: true })
      })
      const { APP_BASE_PATH, resolveAppBasePath } = await server.ssrLoadModule('/src/common/appBasePath.ts')
      assert.equal(APP_BASE_PATH, base)
      assert.equal(resolveAppBasePath('/casainfancias', '/'), '/casainfancias/')
      assert.equal(resolveAppBasePath('/casainfancias-otra/buscar', '/'), '/')
      assert.equal(resolveAppBasePath('/buscar', '/'), '/')

      // El adaptador reemplaza toda la red, también la renovación del token.
      const { default: axios } = await import('axios')
      const originalAdapter = axios.defaults.adapter
      const peticiones = []
      axios.defaults.adapter = async (config) => {
        peticiones.push(axios.getUri(config))
        throw new axios.AxiosError('Sin autorización', 'ERR_BAD_REQUEST', config, null, {
          status: 401, data: {}, headers: {}, config,
        })
      }
      t.after(() => { axios.defaults.adapter = originalAdapter })
      const { http } = await server.ssrLoadModule('/src/common/api/index.ts')
      assert.equal(http.defaults.baseURL, `${base}api/`)
      await assert.rejects(http.get('solicitud/solicitud/'))
      assert.deepEqual(peticiones, [`${base}api/solicitud/solicitud/`, `${base}api/token/refresh/`])
      assert.equal(window.location.href, `${base}login/`)
      assert.equal(datos.has('tokens'), false)
    })
  }
})
