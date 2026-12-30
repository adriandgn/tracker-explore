import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { nueva } from '../scripts/nueva.mjs'
import { tarjetas } from '../scripts/catalogo.mjs'

test('crea un estudio con estructura mínima sin sobrescribir otro', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'explore-nueva-'))
  t.after(() => rm(dir, { recursive:true, force:true }))
  const base = join(dir, 'docs/exploraciones')
  await mkdir(base, { recursive:true })
  const titulo = '¿Reparar <o> cambiar?'
  await nueva(dir, 'reparar', titulo)
  const ficha = JSON.parse(await readFile(join(base,'reparar/ficha.json'), 'utf8'))
  assert.equal(ficha.titulo, titulo)
  const pagina = await readFile(join(base,'reparar/index.html'), 'utf8')
  assert.match(pagina, /¿Reparar &lt;o&gt; cambiar\?/)
  assert.match(await tarjetas(base), /exploraciones\/reparar\/index.html/)
  await assert.rejects(nueva(dir, 'reparar', 'Otro título'), { code:'EEXIST' })
  assert.equal(await readFile(join(base,'reparar/index.html'), 'utf8'), pagina)
})

test('rechaza nombres de carpeta inseguros y títulos vacíos', async () => {
  await assert.rejects(nueva('.', '../afuera', 'Mi estudio'), /carpeta/i)
  await assert.rejects(nueva('.', 'prueba', ' '), /título/i)
})
