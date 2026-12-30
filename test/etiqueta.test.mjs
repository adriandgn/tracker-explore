import test from 'node:test'
import assert from 'node:assert/strict'
import '../docs/exploraciones/etiqueta-qr/modelo.js'

const { ejemplo, validar, cifras, enlace, leer } = globalThis.Pieza
const abrir = d => leer(new URL(enlace(d)).hash)
const fragmento = dato => '#p1.' + Buffer.from(JSON.stringify(dato)).toString('base64url')

test('solo viajan los campos publicados, sin tiempo ni información interna', () => {
  const d = { ...ejemplo('r'), titulo: 'Reparación 🧵', historia: 'Usamos un hilo ocre.',
    peso: 219, minutos: 214, mostrarImpacto: false, credito: false, nota: 'INTERNO' }
  const link = new URL(enlace(d))
  assert.equal(link.origin + link.pathname, 'https://adriandgn.github.io/tracker-explore/exploraciones/etiqueta-qr/')
  assert.equal(link.search, '')
  assert.doesNotMatch(Buffer.from(link.hash.slice(4), 'base64url').toString(), /INTERNO|214|219/)
  const p = abrir(d)
  assert.equal(p.titulo, d.titulo)
  assert.equal(p.historia, d.historia)
  assert.equal(p.peso, null)
  assert.equal(p.credito, false)
  assert.ok(!('minutos' in p) && !('nota' in p))
  assert.equal(cifras(p).textil, null)
})
test('un código por proyecto, reproducible y con versión independiente al editar', () => {
  const d = ejemplo('b')
  const link = enlace(d)
  assert.equal(link, enlace(ejemplo('b')))
  assert.ok(link.length < 115)
  d.unidades = 5
  d.historia = 'Del vaquero al bolso.'
  assert.notEqual(enlace(d), link)
  assert.equal(abrir(d).unidades, 5)
  assert.equal(leer(new URL(link).hash).unidades, 3)
})
test('separa el textil aprovechado del peso final y calcula por pieza y proyecto', () => {
  const d = abrir(ejemplo('b'))
  assert.deepEqual(cifras(d), { textil: [0.3,0.9], co2: [7.582,22.746], agua: [8092,24276] })
  assert.deepEqual(cifras(abrir(ejemplo('r'))), { textil: [0.2,0.4], co2: [4.46,8.92], agua: [4760,9520] })
  assert.deepEqual(cifras(abrir({...d, final:null})), { textil:[0.3,0.9], co2:null, agua:null })
  assert.deepEqual(cifras(abrir({...ejemplo('r'), peso:null})), { textil:null, co2:null, agua:null })
})
test('rechaza borradores incoherentes, fechas inexistentes y códigos extraños', () => {
  for (const datos of [{tipo:'x'}, {titulo:' '}, {unidades:1.5}, {peso:0}, {final:-1}, {fecha:'2026-02-29'}, {historia:'a'.repeat(220)}, {credito:'true'}]) {
    assert.throws(() => validar({...ejemplo('b'), ...datos}))
  }
  for (const hash of ['', '#otro', '#p1.', '#p1.@@', '#p1.'+'a'.repeat(2000),
    fragmento(['b', {u:-3}]), fragmento(['r',{nota:'oculta'}]), fragmento({}), fragmento(['x',{}])]) {
    assert.throws(() => leer(hash))
  }
})
test('acepta los límites de edición con tildes y conserva la fecha de calendario', () => {
  const d = {...ejemplo('b'),titulo:'Á'.repeat(48),historia:'Ñ'.repeat(160),unidades:99,fecha:'2024-02-29'}
  assert.equal(abrir(d).fecha, '2024-02-29')
  assert.equal(abrir(d).historia, d.historia)
})
