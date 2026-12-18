import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createServer } from 'vite'

let server
let Contenido
let Pagina
let AuthContext

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  ;({ SolicitudDetalleContenido: Contenido, ValidarSolicitud: Pagina } =
    await server.ssrLoadModule('/src/features/solicitud/Detalle/Solicitud.tsx'))
  ;({ AuthContext } = await server.ssrLoadModule('/src/common/context/AuthContext.tsx'))
})
after(async () => { await server?.close() })

const solicitud = {
  id: 7, motivo: { id: 1, nombre: 'Consulta' }, equipo: { id: 8, nombre: 'Equipo asignado' },
  validado: false, rechazado: false,
  descripcion: 'Descripción recibida', descripcion_extra: 'Información adicional',
  telefono: '3410000000', correo: 'prueba@example.com', institucion: null,
  adolescentes: [], familiares: [], familiares_validados: [], relaciones_adolescentes: [],
  archivos: [{ id: 2, nombre: 'informe.pdf', tipo_mime: 'application/pdf' }],
  fecha_hora_creacion: '2026-01-01T12:00:00', fecha_hora_entrada: null, fecha_hora_admision: null,
  comentarios: [{ id: 1, comentario: 'Intervención registrada', usuario: 10, usuario_nombre: 'Profesional',
    fecha_hora_creacion: '2026-01-02T12:00:00', fecha_hora_ultmod: '2026-01-02T12:00:00' }],
}

const sesion = {
  authTokens: { access: 'access', refresh: 'refresh' }, userId: 10, equipoId: 8,
  username: 'Profesional', groups: [], initializeAuth: () => {}, logout: () => {},
}
const entrada = [{ id: 1, name: 'entrada' }]
const admision = [{ id: 2, name: 'admision' }]

function renderSolicitud(cambios = {}, usuario = {}) {
  return renderToStaticMarkup(createElement(AuthContext.Provider, { value: { ...sesion, ...usuario } },
    createElement(MemoryRouter, null,
      createElement(Contenido, { solicitud: { ...solicitud, ...cambios }, onActualizar: () => {} }))))
}

test('el detalle completo permite leer datos, adjuntos y comentarios sin habilitar operaciones', () => {
  for (const estado of [{}, { validado: true }, { rechazado: true, motivo_rechazo: 'Motivo informado' }]) {
    const html = renderSolicitud(estado)
    for (const texto of ['Equipo asignado', 'Descripción recibida', 'Información adicional',
      '3410000000', 'prueba@example.com', 'informe.pdf', 'Intervención registrada']) {
      assert.ok(html.includes(texto), texto)
    }
    assert.doesNotMatch(html, /Buscar datos|Agregar familiar|Agregar adolescente|>Derivar<|>Editar<|Agregar comentario/)
  }
})

test('la validación usa el grupo entrada de AuthContext y el equipo asignado', () => {
  assert.match(renderSolicitud({}, { groups: entrada }), /Buscar datos/)
  assert.doesNotMatch(renderSolicitud({}, { groups: admision }), /Buscar datos/)
  assert.doesNotMatch(renderSolicitud({}, { groups: entrada, equipoId: 9 }), /Buscar datos/)
  assert.doesNotMatch(renderSolicitud(), /Buscar datos/)
})

test('derivar, comentar y agregar personas dependen del grupo sin IDs fijos de equipo', () => {
  const vistaEntrada = renderSolicitud({ validado: true }, { groups: entrada })
  assert.match(vistaEntrada, /Agregar familiar/)
  assert.match(vistaEntrada, /Agregar adolescente/)
  assert.doesNotMatch(vistaEntrada, />Derivar<|>Editar<|Agregar comentario/)
  const vistaAdmision = renderSolicitud({ validado: true }, { groups: admision })
  assert.match(vistaAdmision, />Derivar</)
  assert.match(vistaAdmision, /Agregar familiar/)
  assert.match(vistaAdmision, /Agregar comentario/)
  assert.match(vistaAdmision, />Editar</)
})

test('otro equipo, una solicitud rechazada o una sesión anónima no habilitan operaciones', () => {
  for (const [cambios, usuario] of [
    [{ validado: true }, { groups: [...entrada, ...admision], equipoId: 9 }],
    [{ rechazado: true, motivo_rechazo: 'Rechazada' }, { groups: [...entrada, ...admision] }],
    [{ validado: true }, { groups: [...entrada, ...admision], authTokens: null }],
  ]) {
    assert.doesNotMatch(renderSolicitud(cambios, usuario),
      /Buscar datos|Agregar familiar|Agregar adolescente|>Derivar<|>Editar<|Agregar comentario/)
  }
})

test('editar comentarios exige ser el autor además de tener permiso para comentar', () => {
  const html = renderSolicitud({ validado: true }, { groups: admision, userId: 20 })
  assert.match(html, /Agregar comentario/)
  assert.doesNotMatch(html, />Editar</)
})

test('el enlace de regreso conserva el historial y sus filtros', () => {
  const html = renderToStaticMarkup(createElement(MemoryRouter, {
    initialEntries: [{ pathname: '/validar/7', state: { historial: '/historial/1?dni=11111111&page=2' } }],
  }, createElement(Routes, null, createElement(Route, { path: '/validar/:id', element: createElement(Pagina) }))))
  assert.match(html, /href="\/historial\/1\?dni=11111111&amp;page=2"/)
  assert.match(html, /Volver al historial/)
})
