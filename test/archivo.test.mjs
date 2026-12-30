import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import '../docs/exploraciones/etiqueta-qr/modelo.js'
import '../docs/exploraciones/etiqueta-qr/expediente.js'
import '../docs/exploraciones/etiqueta-qr/vendor.js'

const { ejemplo } = globalThis.Pieza
const texto = bytes => new TextDecoder().decode(bytes)
const json = bytes => JSON.parse(texto(bytes))
const copia = p => globalThis.Expediente.archivos(p)

test('el ZIP conserva el resultado del taller, sin relato, perfil ni enlace público', async () => {
  const d = {...ejemplo('r'), titulo:'<img src=x onerror=alert(1)>', historia:'NO_EXPORTAR', mostrarImpacto:false}
  const files = await copia(d)
  const ficha = texto(files['resources/ficha.html'])
  assert.match(ficha,/&lt;img/)
  assert.doesNotMatch(ficha,/<img|<script/)
  assert.doesNotMatch(Object.values(files).map(texto).join(''),/NO_EXPORTAR|#p1\.|Julián/)
  const dpp = json(files['dpp.json'])
  assert.equal(dpp.data.project.repairDetail.repairTimeMinutes,45)
  assert.equal(dpp.extensions['community.rived.tracker'].calculation.results.textileKgProduction,0.4)
  assert.equal(dpp.data.isDemo,true)
  assert.deepEqual([...globalThis.Herramientas.zip(files).slice(0,2)], [80,75])
})
test('cada captura tiene su identidad y manifiesto con tamaños y huellas comprobables', async () => {
  const a = await copia(ejemplo('b'))
  const m = json(a['manifest.json'])
  assert.notEqual(m.snapshot.id,json((await copia(ejemplo('b')))['manifest.json']).snapshot.id)
  assert.equal(m.snapshot.passportId,json(a['dpp.json']).passportId)
  assert.equal(m.entries.length,5)
  for(const entry of m.entries) {
    assert.equal(entry.byteLength,a[entry.path].length)
    assert.equal(entry.sha256,createHash('sha256').update(a[entry.path]).digest('hex'))
  }
})
test('si falta el peso final se conserva el textil y se omiten estimaciones', async () => {
  const files = await copia({...ejemplo('b'),final:null})
  const calc = json(files['dpp.json']).extensions['community.rived.tracker'].calculation
  assert.deepEqual(calc.results,{textileKgPerUnit:0.3,textileKgProduction:0.9})
  assert.match(texto(files['resources/ficha.html']),/Sin dato/)
})
