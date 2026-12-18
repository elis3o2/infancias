import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let server
let grupoConHistorias

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  ;({ grupoConHistorias } = await server.ssrLoadModule('/src/features/persona/Historial/GrupoFamiliar/utils.ts'))
})

after(async () => {
  await server?.close()
})

const nino = { dni: '11111111', sexo: 'F' }
const registrado = {
  id: '22222222:F', validado: true, vinculos: ['Madre'], origenes: ['Familiar registrado'], solicitudes: [1, 2],
  datos: { nombre: 'Ana', apellido: 'Prueba', dni: '22222222', sexo: 'F', hc: 102, hcf: 100, telefono: '3410000000' },
}
const historia = {
  nombre: 'Ana externa', apellido: 'Prueba', DNI: '22222222', sexo: 'F', numeroHCI: 102, hcf: 100,
  flag_discapacidades: 1, flag_violencias: 0,
}

test('une salud sin duplicar ni modificar identidad, vínculos o contactos registrados', () => {
  const copia = structuredClone(registrado)
  const grupo = grupoConHistorias([registrado], [historia], nino)
  assert.equal(grupo.length, 1)
  assert.equal(grupo[0].datos.nombre, 'Ana')
  assert.equal(grupo[0].datos.telefono, '3410000000')
  assert.equal(grupo[0].datos.discapacidades, true)
  assert.equal(grupo[0].datos.violencias, false)
  assert.deepEqual(grupo[0].vinculos, ['Madre'])
  assert.deepEqual(grupo[0].solicitudes, [1, 2])
  assert.deepEqual(registrado, copia)
})

test('incluye integrantes externos y excluye al niño de su propio grupo', () => {
  const grupo = grupoConHistorias([], [historia, { ...historia, DNI: nino.dni, numeroHCI: 101 }], nino)
  assert.equal(grupo.length, 1)
  assert.equal(grupo[0].datos.dni, '22222222')
  assert.equal(grupo[0].validado, false)
  assert.deepEqual(grupo[0].vinculos, [])
})

test('no fusiona identidades de distinto sexo ni reemplaza una HC diferente', () => {
  assert.equal(grupoConHistorias([registrado], [{ ...historia, sexo: 'M' }], nino).length, 2)
  const grupo = grupoConHistorias([registrado], [{ ...historia, numeroHCI: 999 }], nino)
  assert.equal(grupo[0].datos.hc, 102)
  assert.equal(grupo[0].datos.discapacidades, undefined)
})

test('conserva el grupo registrado cuando no hay datos externos', () => {
  assert.deepEqual(grupoConHistorias([registrado], [], nino), [registrado])
})

test('conserva la HCF registrada si la consulta externa no informa una', () => {
  const grupo = grupoConHistorias([registrado], [{ ...historia, hcf: null }], nino)
  assert.equal(grupo[0].datos.hcf, registrado.datos.hcf)
  assert.equal(grupo[0].datos.discapacidades, true)
})
