import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let InstitucionInicial
let InstitucionForm
let institucionFormEsValida
let institucionFormToInstitucionInput
let prepararInstitucion

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom',
  })
  ;({ InstitucionInicial } = await server.ssrLoadModule('/src/features/domicilio/Institucion/types.ts'))
  ;({ InstitucionForm } = await server.ssrLoadModule('/src/features/domicilio/Institucion/components/InstitucionForm.tsx'))
  ;({ institucionFormEsValida, institucionFormToInstitucionInput } = await server.ssrLoadModule('/src/features/domicilio/Institucion/utils.ts'))
  ;({ prepararInstitucion } = await server.ssrLoadModule('/src/features/solicitud/Creacion/utils.ts'))
})
after(async () => { await server?.close() })

const provincia = { id: 1, nombre: 'Santa Fe' }
const departamento = { id: 10, nombre: 'San Lorenzo', provincia }
const geo = {
  id: 'direccion-1', name: 'Pellegrini 1234', nombreCalle: 'Pellegrini', codigoCalle: 100,
  altura: 1234, bis: false, letra: '', codigoInterseccion: null, nombreInterseccion: null,
  coordenada_x: 1, coordenada_y: 2, latitud: -32.95, longitud: -60.65,
}

function institucion(cambios = {}) {
  return { ...InstitucionInicial, modo: 'cargar', nombre: 'Escuela de prueba', tipo: { id: 1, nombre: 'Escuela' }, ...cambios }
}
function externa(cambios = {}) {
  return institucion({ es_rosario: false, domicilio: {
    ...InstitucionInicial.domicilio, nombre: 'San Martín 100', provincia, departamento, id_departamento: departamento.id,
  }, ...cambios })
}
function rosarina(cambios = {}) {
  return institucion({ es_rosario: true, domicilio: {
    ...InstitucionInicial.domicilio, nombre: geo.name, id_departamento: 520,
    domicilio_validado: geo, observaciones: 'Entrada por el patio',
  }, ...cambios })
}
function render(datos) {
  return renderToStaticMarkup(createElement(InstitucionForm, { institucion: datos, setInstitucion: () => {} }))
}
function guardarHabilitado(html) {
  const boton = [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)]
    .find(([, , contenido]) => contenido === 'Guardar')
  assert.ok(boton, 'Debe estar el botón Guardar')
  return !/\bdisabled(?:=|\s|$)/.test(boton[1])
}

test('cargar una institución exige responder si es de Rosario', () => {
  const datos = institucion()
  const html = render(datos)
  assert.match(html, /¿La institución es de Rosario\?/)
  assert.match(html, /value="si"/)
  assert.match(html, /value="no"/)
  assert.doesNotMatch(html, />Provincia<|>Departamento<|>Buscar</)
  assert.equal(guardarHabilitado(html), false)
  assert.equal(institucionFormEsValida(datos), false)
  assert.throws(() => institucionFormToInstitucionInput(datos), /confirmá su domicilio/)
})

test('Rosario usa el buscador compartido y exige una dirección confirmada', () => {
  const datos = institucion({ es_rosario: true })
  const html = render(datos)
  assert.match(html, />Buscar</)
  assert.match(html, /Observaciones/)
  assert.doesNotMatch(html, />Provincia<|>Departamento</)
  assert.equal(guardarHabilitado(html), false)
  const soloTexto = rosarina({ domicilio: { ...rosarina().domicilio, domicilio_validado: null } })
  assert.equal(institucionFormEsValida(soloTexto), false)
  assert.throws(() => institucionFormToInstitucionInput(soloTexto), /confirmá su domicilio/)
})

test('la institución de Rosario conserva dirección validada, coordenadas y observaciones en el envío', () => {
  const datos = rosarina()
  const html = render(datos)
  assert.match(html, /Pellegrini 1234/)
  assert.match(html, /Editar domicilio/)
  assert.equal(guardarHabilitado(html), true)
  assert.deepEqual(institucionFormToInstitucionInput(datos), {
    nombre: datos.nombre, id_tipo: datos.tipo.id,
    domicilio: { nombre: geo.name, id_departamento: 520, domicilio_validado: geo, observaciones: 'Entrada por el patio' },
  })
  const payload = prepararInstitucion(datos)
  assert.deepEqual(payload.institucion.domicilio.domicilio_validado, geo)
  assert.equal('es_rosario' in payload.institucion, false)
  assert.equal('provincia' in payload.institucion.domicilio, false)
})

test('fuera de Rosario mantiene dirección manual, provincia y departamento', () => {
  const datos = externa()
  const html = render(datos)
  assert.match(html, /Provincia/)
  assert.match(html, /Departamento/)
  assert.doesNotMatch(html, />Buscar</)
  assert.equal(guardarHabilitado(html), true)
  assert.deepEqual(institucionFormToInstitucionInput(datos).domicilio, {
    nombre: 'San Martín 100', id_departamento: departamento.id, domicilio_validado: null, observaciones: null,
  })
})

test('la carga manual rechaza ubicación incompleta o departamentos de otra provincia', () => {
  for (const cambio of [
    { nombre: ' ' }, { provincia: null }, { departamento: null }, { id_departamento: null },
    { provincia: { id: 2, nombre: 'Córdoba' } },
  ]) {
    const datos = externa({ domicilio: { ...externa().domicilio, ...cambio } })
    assert.equal(institucionFormEsValida(datos), false)
    assert.throws(() => institucionFormToInstitucionInput(datos), /confirmá su domicilio/)
  }
})

test('seleccionar una institución existente conserva el envío por ID', () => {
  const datos = institucion({ modo: 'seleccionar', id: 42 })
  const html = render(datos)
  assert.doesNotMatch(html, /¿La institución es de Rosario\?/)
  assert.equal(guardarHabilitado(html), true)
  assert.deepEqual(institucionFormToInstitucionInput(datos), { id_institucion: 42 })
  assert.deepEqual(prepararInstitucion(datos), { id_institucion: 42 })
})
