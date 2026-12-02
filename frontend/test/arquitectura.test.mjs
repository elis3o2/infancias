import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import ts from 'typescript'

const root = fileURLToPath(new URL('./src/', import.meta.url))
async function archivos(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  return (await Promise.all(entries.map((entry) => entry.isDirectory()
    ? archivos(path.join(dir, entry.name)) : path.join(dir, entry.name)))).flat()
}
const fuentes = new Map(await Promise.all((await archivos(root))
  .filter((file) => /\.tsx?$/.test(file))
  .map(async (file) => [path.relative(root, file), ts.createSourceFile(file,
    await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true)])))

function resolver(origen, ruta) {
  const base = ruta.startsWith('@/') ? ruta.slice(2)
    : ruta.startsWith('.') ? path.normalize(path.join(path.dirname(origen), ruta)) : null
  return base && [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((file) => fuentes.has(file))
}

function dominio(file) {
  const [, nombre, resto] = file.match(/^features\/([^/]+)\/(.*)$/) ?? []
  return nombre ? { nombre, modulo: resto.includes('/') ? resto.split('/')[0] : null } : null
}

const dependencias = []
for (const [file, source] of fuentes) {
  function visitar(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      const ruta = node.moduleSpecifier.text
      const clause = ts.isImportDeclaration(node) ? node.importClause : node
      const elements = ts.isImportDeclaration(node) ? clause?.namedBindings?.elements : node.exportClause?.elements
      const soloTipos = clause?.isTypeOnly || (elements?.length && elements.every((item) => item.isTypeOnly))
      dependencias.push({ file, ruta, target: resolver(file, ruta), soloTipos, dinamica: false })
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteral(node.arguments[0])) {
      const ruta = node.arguments[0].text
      dependencias.push({ file, ruta, target: resolver(file, ruta), soloTipos: false, dinamica: true })
    }
    ts.forEachChild(node, visitar)
  }
  visitar(source)
}

test('los dominios y módulos hermanos se consumen por su interfaz pública', () => {
  const errores = []
  for (const { file, ruta, target } of dependencias) {
    if (!target) {
      if ((ruta.startsWith('.') || ruta.startsWith('@/')) && !/\.(css|svg|png|jpg)$/.test(ruta)) errores.push(`${file}: no se resuelve ${ruta}`)
      continue
    }
    const origen = dominio(file), destino = dominio(target)
    if (origen && target.startsWith('pages/')) errores.push(`${file} depende de una página`)
    if (file.startsWith('common/') && destino) errores.push(`${file} depende del dominio ${destino.nombre}`)
    if (destino && origen?.nombre !== destino.nombre && target !== `features/${destino.nombre}/index.ts`) errores.push(`${file} accede al detalle interno ${target}`)
    if (origen?.nombre === destino?.nombre && destino?.modulo && origen.modulo !== destino.modulo && target !== `features/${destino.nombre}/${destino.modulo}/index.ts`) errores.push(`${file} evita la interfaz de ${destino.modulo}`)
    if (origen && target === `features/${origen.nombre}/index.ts`) errores.push(`${file} importa su propio dominio`)
    if (origen?.modulo && target === `features/${origen.nombre}/${origen.modulo}/index.ts`) errores.push(`${file} importa su propio módulo`)
  }
  assert.deepEqual(errores, [])
})

test('las interfaces públicas solo declaran exportaciones explícitas', () => {
  for (const [file, source] of fuentes) {
    if (!file.endsWith('/index.ts')) continue
    for (const node of source.statements) {
      assert.ok(ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause), file)
    }
  }
})

test('el grafo de dependencias de ejecución no tiene ciclos', () => {
  const graph = new Map([...fuentes.keys()].map((file) => [file, []]))
  for (const { file, target, soloTipos, dinamica } of dependencias) {
    if (target && !soloTipos && !dinamica) graph.get(file).push(target)
  }
  const visitados = new Set(), activos = new Set(), camino = []
  function visitar(file) {
    assert.ok(!activos.has(file), `Dependencia circular: ${[...camino, file].join(' → ')}`)
    if (visitados.has(file)) return
    activos.add(file); camino.push(file)
    graph.get(file).forEach(visitar)
    camino.pop(); activos.delete(file); visitados.add(file)
  }
  graph.forEach((_, file) => visitar(file))
})

test('las llamadas HTTP pertenecen a las APIs y las páginas solo componen pantallas', () => {
  for (const [file, source] of fuentes) {
    function visitar(node) {
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
        && node.expression.expression.getText(source) === 'http') {
        assert.equal(path.basename(file), 'api.ts', `${file} contiene una llamada HTTP`)
      }
      if (file.startsWith('pages/') && ts.isCallExpression(node)
        && /^use[A-Z]/.test(node.expression.getText(source))) {
        assert.fail(`${file} contiene lógica que corresponde a una funcionalidad`)
      }
      ts.forEachChild(node, visitar)
    }
    visitar(source)
  }
})
