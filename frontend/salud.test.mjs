import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let salud
let historias
let DatosSalud

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  const root = '/src/features/persona/Salud'
  salud = await server.ssrLoadModule(`${root}/index.ts`)
  historias = await server.ssrLoadModule(`${root}/utils.ts`)
  ;({ DatosSalud } = salud)
})

after(async () => {
  await server?.close()
})

const integrante = {
  idPersona: 1, DNI: '11111111', sexo: 'F', numeroHCI: 10,
  nombre: 'Nombre externo', apellido: 'Prueba', fechaNacimiento: '2010-01-01',
  flag_discapacidades: 1, flag_violencias: 0,
}
const respuesta = { hcf: 100, resultados: [integrante] }

test('normaliza HC y HCF positivas sin inventar valores para datos ausentes', () => {
  for (const valor of [undefined, null, '', '  ', 0, '0', -1, 'abc', 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1, true]) {
    assert.equal(salud.numeroHC(valor), null)
    assert.deepEqual(salud.obtenerDatosSalud({ hc: valor, hcf: valor }), { hc: null, hcf: null })
  }
  assert.deepEqual(salud.obtenerDatosSalud({ hc: ' 10 ', hcf: 100, discapacidades: 0, violencias: true }), {
    hc: 10, hcf: 100, discapacidades: false, violencias: true,
  })
  assert.deepEqual(historias.historiasFamiliares([null, { hcf: 100 }, { hcf: '100' }, { hcf: 0 }]), [100])
})

test('al cambiar de familia expone solo las historias actuales y conserva el caché reutilizable', () => {
  const cache = new Map([[100, { datos: respuesta }], [200, { datos: { hcf: 200, resultados: [{ ...integrante, numeroHCI: 20, DNI: '22222222' }] } }]])
  const actuales = historias.seleccionarHistorias([200], cache)
  assert.deepEqual(historias.integrantesHistorias(actuales).map(item => item.DNI), ['22222222'])
  assert.equal(historias.seleccionarHistorias([], cache).size, 0)
  assert.equal(cache.size, 2)
  assert.equal(historias.seleccionarHistorias([100], cache).get(100).datos, respuesta)
})

test('consulta secuencialmente, evita duplicados y conserva los resultados previos', async () => {
  const llamadas = []
  const actualizaciones = []
  const anteriores = new Map([[100, { datos: respuesta }]])
  const resultado = await historias.consultarHistoriasPorEtapas([100, 200, 200, 300], anteriores,
    datos => actualizaciones.push(datos), new AbortController().signal,
    async hcf => { llamadas.push(hcf); return { hcf, resultados: [] } })
  assert.deepEqual(llamadas, [200, 300])
  assert.deepEqual([...resultado.keys()], [100, 200, 300])
  assert.equal(anteriores.size, 1)
  assert.equal(actualizaciones[0].size, 2)
  assert.equal(actualizaciones[1].size, 3)
})

test('distingue historias inexistentes de fallos y permite reintentar solo los fallos', async () => {
  const controller = new AbortController()
  const inicial = await historias.consultarHistoriasPorEtapas([100, 200], new Map(), () => {}, controller.signal,
    async hcf => { if (hcf === 100) throw new Error('Sin conexión'); return null })
  assert.equal(historias.historiaResuelta(100, inicial), false)
  assert.equal(historias.historiaResuelta(200, inicial), true)
  const conservadas = new Map([...inicial].filter(([, item]) => 'datos' in item))
  const llamadas = []
  const final = await historias.consultarHistoriasPorEtapas([100, 200], conservadas, () => {}, controller.signal,
    async hcf => { llamadas.push(hcf); return respuesta })
  assert.deepEqual(llamadas, [100])
  assert.equal(historias.historiaResuelta(100, final), true)
})

test('una consulta cancelada no publica resultados ni continúa con otra historia', async () => {
  const controller = new AbortController()
  let llamadas = 0
  let actualizaciones = 0
  await assert.rejects(historias.consultarHistoriasPorEtapas([100, 200], new Map(), () => actualizaciones++, controller.signal,
    async () => { llamadas++; controller.abort(); return respuesta }), { name: 'AbortError' })
  assert.equal(llamadas, 1)
  assert.equal(actualizaciones, 0)
})

test('actualiza salud solo si coinciden HC, DNI y sexo, sin modificar identidad ni contactos', () => {
  const persona = { nombre: 'Nombre registrado', dni: '11111111', sexo: 'F', hc: 10, hcf: 100, telefono: '3410000000' }
  const copia = structuredClone(persona)
  const consultas = new Map([[100, { datos: respuesta }]])
  const actualizada = salud.aplicarSalud(persona, persona.dni, persona.sexo, consultas)
  assert.equal(actualizada.nombre, persona.nombre)
  assert.equal(actualizada.telefono, persona.telefono)
  assert.equal(actualizada.discapacidades, true)
  assert.equal(actualizada.violencias, false)
  assert.deepEqual(persona, copia)
  for (const otra of [{ ...persona, hc: 11 }, { ...persona, dni: '22222222' }, { ...persona, sexo: 'M' }]) {
    assert.equal(salud.aplicarSalud(otra, otra.dni, otra.sexo, consultas), otra)
  }
})

test('la vista distingue indicadores ausentes de negativos y no muestra historias cero', () => {
  const html = renderToStaticMarkup(createElement(DatosSalud, { persona: { hc: 0, hcf: ' ', discapacidades: false, violencias: true } }))
  for (const texto of ['Sin historia clínica', 'Sin informar', '>No<', '>Sí<']) assert.ok(html.includes(texto), texto)
  assert.ok(!html.includes('>0<'))
})
