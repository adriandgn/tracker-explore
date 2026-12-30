// Mejora progresiva. Todas las fichas y sus enlaces ya están en el HTML.
const form = document.querySelector('#filtros')
const buscar = document.querySelector('#buscar')
const tipo = document.querySelector('#tipo')
const tema = document.querySelector('#tema')
const normalizar = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const fichas = Array.from(document.querySelectorAll('#resultados article'), elemento => ({
  elemento,
  tipo: elemento.querySelector('.tipo').textContent,
  temas: Array.from(elemento.querySelectorAll('li'), li => li.textContent),
  texto: normalizar(elemento.textContent + ' ' + elemento.dataset.claves)
}))

function opciones(select, valores) {
  const ordenados = [...new Set(valores)].sort((a, b) => a.localeCompare(b, 'es'))
  for (const valor of ordenados) select.add(new Option(valor, valor))
}

function filtrar() {
  const palabras = normalizar(buscar.value).trim().split(/\s+/).filter(Boolean)
  let n = 0
  for (const ficha of fichas) {
    const coincide = (!tipo.value || ficha.tipo === tipo.value)
      && (!tema.value || ficha.temas.includes(tema.value))
      && palabras.every(palabra => ficha.texto.includes(palabra))
    ficha.elemento.hidden = !coincide
    if (coincide) n++
  }
  document.querySelector('#cuenta').textContent = n === fichas.length
    ? (n === 1 ? '1 exploración' : n + ' exploraciones')
    : n + ' de ' + fichas.length + ' exploraciones'
  document.querySelector('#vacio').hidden = n > 0
  document.querySelector('#reiniciar').disabled = !(tipo.value || tema.value || buscar.value)
}

opciones(tipo, fichas.map(f => f.tipo))
opciones(tema, fichas.flatMap(f => f.temas))
form.addEventListener('submit', event => event.preventDefault())
form.addEventListener('input', filtrar)
form.addEventListener('reset', event => {
  event.preventDefault()
  buscar.value = tipo.value = tema.value = ''
  buscar.focus()
  filtrar()
})
window.addEventListener('pageshow', filtrar)
form.hidden = false
filtrar()
