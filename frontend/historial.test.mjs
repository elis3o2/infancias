import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createServer } from 'vite'

let server
let filtros
let intervenciones
let componentes
let Detalle
let GrupoFamiliar

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  const root = '/src/features/persona/Historial'
  filtros = await server.ssrLoadModule(`${root}/Busqueda/filtros.ts`)
  intervenciones = await server.ssrLoadModule(`${root}/Intervenciones/intervenciones.ts`)
  componentes = await server.ssrLoadModule(`${root}/index.ts`)
  ;({ HistorialNinoDetalle: Detalle } = await server.ssrLoadModule(`${root}/Detalle/HistorialNinoDetalle.tsx`))
  ;({ GrupoFamiliarHistorial: GrupoFamiliar } = await server.ssrLoadModule(`${root}/GrupoFamiliar/GrupoFamiliarHistorial.tsx`))
})

after(async () => {
  await server?.close()
})

function renderRoute(path, route, Component) {
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] },
    createElement(Routes, null, createElement(Route, { path: route, element: createElement(Component) }))))
}

const nino = {
  id: 1, nombre: 'Ana', apellido: 'Prueba', dni: '11111111', sexo: 'F',
  fecha_nacimiento: '2010-01-01', legajo: 80, carpeta: 90, validado: true,
}
const solicitud = {
  id: 7, motivo: 'Consulta', equipo: 'Equipo de prueba', validado: true, rechazado: false,
  descripcion: 'Descripción de prueba', descripcion_extra: null, motivo_rechazo: null,
  fecha_hora_creacion: '2026-01-01T12:00:00', fecha_hora_entrada: null,
  fecha_hora_admision: null, comentarios: [],
}

test('los filtros conservan criterios de la URL y validan sus límites', () => {
  const leidos = filtros.leerFiltrosHistorial(new URLSearchParams('nombre=%20Ana%20&dni=11111111&page=2'))
  assert.deepEqual(filtros.prepararBusquedaHistorial(leidos), { nombre: 'Ana', dni: '11111111' })
  for (const query of ['', 'nombre=A', 'dni=12', 'legajo=0', 'legajo=2147483648']) {
    assert.throws(() => filtros.prepararBusquedaHistorial(filtros.leerFiltrosHistorial(new URLSearchParams(query))))
  }
})

test('las intervenciones conservan la solicitud y se ordenan por fecha e ID', () => {
  const solicitudes = [
    { ...solicitud, comentarios: [{ id: 1, fecha_hora_creacion: '2026-01-01T12:00:00' }] },
    { ...solicitud, id: 8, comentarios: [
      { id: 2, fecha_hora_creacion: '2026-01-02T12:00:00' },
      { id: 3, fecha_hora_creacion: '2026-01-02T12:00:00' },
    ] },
  ]
  const copia = structuredClone(solicitudes)
  const resultado = intervenciones.intervencionesDelHistorial(solicitudes)
  assert.deepEqual(resultado.map(({ id, solicitud }) => [id, solicitud]), [[3, 8], [2, 8], [1, 7]])
  assert.deepEqual(solicitudes, copia)
})

test('la entrada pública de búsqueda muestra el formulario y conserva los filtros al cargar', () => {
  const inicial = renderRoute('/historial', '/historial', componentes.BusquedaNinos)
  assert.match(inicial, /Ingresá algún dato para buscar/)
  const buscando = renderRoute('/historial?dni=11111111&page=2', '/historial', componentes.BusquedaNinos)
  assert.match(buscando, /value="11111111"/)
  assert.match(buscando, /aria-label="Buscando niños"/)
})

test('la entrada pública del detalle rechaza IDs inválidos y mantiene el enlace a la búsqueda', () => {
  const html = renderRoute('/historial/incorrecto?dni=11111111&page=2', '/historial/:id', componentes.HistorialNino)
  assert.match(html, /El niño indicado no es válido/)
  assert.match(html, /href="\/historial\?dni=11111111&amp;page=2"/)
})

test('el detalle muestra resumen, contadores y panel de solicitudes enlazado a su pestaña', () => {
  const html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: ['/historial/1?dni=11111111'] }, createElement(Detalle, {
    historial: { nino, persona: { ...nino, hc: null, hcf: null }, solicitudes: [solicitud], grupo_familiar: [] },
  })))
  for (const texto of ['Ana', '11111111', 'Solicitudes (1)', 'Intervenciones (0)', 'Grupo familiar (0)', 'Descripción de prueba']) {
    assert.ok(html.includes(texto), texto)
  }
  assert.match(html, /aria-controls="historial-solicitudes-panel"/)
  assert.match(html, /aria-labelledby="historial-solicitudes-tab"/)
  assert.match(html, /href="\/validar\/7"/)
  assert.match(html, /aria-label="Ver solicitud #7 completa"/)
})

test('el grupo familiar distingue carga, vacío y tarjetas con datos opcionales ausentes', () => {
  for (const pendiente of [true, false]) {
    const html = renderToStaticMarkup(createElement(GrupoFamiliar, { integrantes: [], pendiente }))
    assert.ok(html.includes(pendiente ? 'Consultando los integrantes' : 'No se encontraron integrantes'))
  }
  const integrante = {
    id: 'familiar:1', datos: { nombre: 'María', apellido: 'Prueba' },
    validado: false, vinculos: ['Madre'], origenes: ['Familiar registrado'], solicitudes: [7],
  }
  const html = renderToStaticMarkup(createElement(GrupoFamiliar, { integrantes: [integrante], pendiente: false }))
  for (const texto of ['María', 'Madre', 'Sin informar', '#7']) assert.ok(html.includes(texto), texto)
})
