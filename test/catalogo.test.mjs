import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tarjetas } from '../scripts/catalogo.mjs'

const ficha = {
  titulo: 'Reparación <local>',
  resumen: 'Entrevistas sobre el botón "Guardar".',
  fecha: '2026-04-04',
  tipo: 'Entrevista',
  temas: ['Textiles', 'Talleres'],
  claves: ['Cremalleras']
}

async function biblioteca(t) {
  const dir = await mkdtemp(join(tmpdir(), 'explore-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  async function crear(id, datos) {
    await mkdir(join(dir, id))
    await writeFile(join(dir, id, 'ficha.json'), JSON.stringify(datos))
    await writeFile(join(dir, id, 'index.html'), '<h1>Prueba</h1>')
  }
  return { dir, crear }
}

test('descubre nuevas carpetas, ordena por fecha y escapa los datos de las fichas', async t => {
  const { dir, crear } = await biblioteca(t)
  await crear('antigua', ficha)
  await crear('ultima', { ...ficha, fecha:'2026-04-05' })
  const html = await tarjetas(dir)
  assert.ok(html.indexOf('ultima/index.html') < html.indexOf('antigua/index.html'))
  assert.match(html, /exploraciones\/antigua\/index.html/)
  assert.match(html, /Reparación &lt;local&gt;/)
  assert.match(html, /Cremalleras/)
})

test('avisa cuando una ficha apunta a una portada inexistente', async t => {
  const { dir, crear } = await biblioteca(t)
  await crear('taller', { ...ficha, portada:'no-existe.jpg' })
  await assert.rejects(tarjetas(dir), /no-existe.jpg/)
})

test('impide referencias fuera de la carpeta de la exploración', async t => {
  const { dir, crear } = await biblioteca(t)
  await crear('taller', { ...ficha, recursos: [{texto:'Ver ejemplo', ruta:'../index.html'}] })
  await assert.rejects(tarjetas(dir), /ruta/i)
})

test('detecta una fecha imposible', async t => {
  const { dir, crear } = await biblioteca(t)
  await crear('taller', { ...ficha, fecha:'2026-02-31' })
  await assert.rejects(tarjetas(dir), /fecha/i)
})
