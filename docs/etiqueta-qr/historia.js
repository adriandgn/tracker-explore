globalThis.Historia = (() => {
  const $ = id => document.getElementById(id)
  function alcance(p,indice) {
    $('individual').setAttribute('aria-pressed',String(indice === 0))
    $('total').setAttribute('aria-pressed',String(indice === 1))
    $('valores').replaceChildren()
    for (const fila of Expediente.filas(p)) {
      if (fila[indice+1] === 'Sin dato') continue
      const dt = document.createElement('dt')
      const dd = document.createElement('dd')
      dt.textContent = fila[0]
      dd.textContent = fila[indice+1]
      $('valores').append(dt,dd)
    }
  }

  function mostrar(p,hash) {
    const b = p.tipo === 'b'
    const unidad = b ? 'bolso' : 'camiseta'
    const n = p.unidades
    const grupo = n + ' ' + unidad + (n === 1 ? '' : 's')
    $('categoria').textContent = b ? 'Transformación' : 'Reparación'
    $('tituloPublico').textContent = p.titulo
    $('autoria').hidden = !p.credito
    $('autoria').textContent = p.credito ? (b ? 'Taller de Mara' : 'Taller de Julián') : ''
    $('fechaPublica').textContent = Expediente.fecha(p.fecha)
    $('relato').textContent = p.historia
    $('lote').textContent = n === 1 ? 'Este proyecto consta de una sola pieza.' :
      'Esta historia es común a ' + grupo + ' del mismo proyecto.'
    $('compartir').onclick = () => Etiqueta.copiar(new URL(hash,Pieza.enlace(p)).href)
    $('impacto').hidden = !p.mostrarImpacto
    if (!p.mostrarImpacto) return
    const {textil,co2} = Pieza.cifras(p)
    $('individual').textContent = 'Por '+unidad
    $('total').textContent = 'Proyecto · '+grupo
    $('individual').parentElement.hidden = n === 1 || (!textil && !co2)
    $('individual').onclick = () => alcance(p,0)
    $('total').onclick = () => alcance(p,1)
    alcance(p,0)
    $('estimaciones').textContent = co2 ? 'El CO₂e y el agua son estimaciones de producción evitada.' :
      'Faltan datos de peso para estimar la producción evitada.'
    $('metodo').open = false
    $('metodo').hidden = !textil && !co2
    $('fundamento').textContent = Expediente.metodo(p)
    const pesos = []
    if (p.peso) pesos.push((b ? 'Vaquero recuperado' : 'Camiseta conservada')+' · '+p.peso+' g por pieza ('+Expediente.fuente(p).toLowerCase()+').')
    if (b && p.final) pesos.push('Bolso terminado · '+p.final+' g por pieza.')
    $('pesos').textContent = pesos.join(' ')
    $('factores').hidden = !co2
    $('factores').textContent = 'Por cada kilo de producción evitada se estiman 22,3 kg de CO₂e y 23 800 litros de agua. Son factores ilustrativos del piloto.'
  }
  return { mostrar }
})()
