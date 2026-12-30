(() => {
  const $ = id => document.getElementById(id)
  const todos = selector => Array.from(document.querySelectorAll(selector))
  const pasos = ['proyecto','revision','etiqueta']
  const ficha = {b:Pieza.ejemplo('b'),r:Pieza.ejemplo('r')}
  const clave = 'tracker.explore.etiqueta.v1'
  let tipo = 'b', destino, retorno, borrador, listo = false

  const imagenes = {
    b:['Vaqueros gastados con los bolsillos intactos.', 'El bolsillo se cose sobre un panel de denim.', 'Bolso de retales con el bolsillo original.'],
    r:['El bajo de la camiseta empieza a soltarse.', 'Una costura refuerza el borde de la prenda.', 'Camiseta reparada con una costura de color.']
  }
  function galeria(t,indice) {
    $('galeria').hidden = false
    $('galeria').classList.toggle('menta',t === 'r')
    $('material').textContent = t === 'b' ? 'Denim recuperado' : 'Camiseta reparada'
    $('numero').textContent = '0'+(indice+1)+' / 03'
    $('ilustracion').src = t+'-'+indice+'.svg'
    $('ilustracion').alt = imagenes[t][indice]
    $('leyenda').textContent = imagenes[t][indice]
    todos('[data-foto]').forEach((boton,n) => {
      boton.setAttribute('aria-pressed',String(n === indice))
      boton.onclick = () => galeria(t,n)
    })
  }
  function cargar(t) {
    tipo=t
    const p=ficha[t]
    $('formulario').elements.tipo.value = t
    for (const id of ['titulo','historia','unidades','fecha','peso','final','minutos']) {
      $(id).value = p[id] ?? ''
      $(id).setCustomValidity('')
    }
    $('campoFinal').hidden = $('final').disabled = t === 'r'
    $('campoTiempo').hidden = $('minutos').disabled = t === 'b'
    $('nombrePeso').textContent = t === 'b' ? 'Vaquero por bolso (g)' : 'Peso por camiseta (g)'
    $('origen').textContent = t === 'b' ? 'Indica cuánto tejido se reutilizó y cuánto pesa cada bolso terminado. Puedes dejar los pesos en blanco.'
      : 'Usamos 200 g como referencia de catálogo. Puedes cambiar el peso o dejarlo en blanco.'
    $('conteo').textContent = p.historia.length+' / 160'
    $('errorFormulario').hidden = true
    galeria(t,2)
  }
  function leerFormulario() {
    const d = {...ficha[tipo], titulo:$('titulo').value.trim(), historia:$('historia').value.trim(),
      fecha:$('fecha').value, unidades:$('unidades').valueAsNumber}
    for (const id of ['peso','final','minutos']) d[id] = $(id).value === '' ? null : $(id).valueAsNumber
    return d
  }
  function guardar() {
    try { sessionStorage.setItem(clave,JSON.stringify({tipo,p:ficha[tipo],listo})) } catch {
      $('formulario').querySelector('small').textContent = 'Usa datos ficticios. El borrador se perderá al recargar.'
    }
  }
  function restaurar() {
    try {
      const datos = JSON.parse(sessionStorage.getItem(clave))
      const p = Pieza.validar(datos?.p)
      tipo = p.tipo
      ficha[tipo] = p
      listo = datos.listo === true
      borrador = true
    } catch { /* Se inicia el ejemplo al abrir una pestaña sin borrador. */ }
    cargar(tipo)
  }

  function revisar(p) {
    $('nombreRevision').textContent = p.titulo
    $('detalleRevision').textContent = p.unidades+(p.unidades === 1 ? ' pieza' : ' piezas')+' · '+Expediente.fecha(p.fecha)
    $('tabla').replaceChildren()
    for (const fila of Expediente.filas(p)) {
      const tr = $('tabla').insertRow()
      fila.forEach((s,i) => {
        const td = document.createElement(i ? 'td' : 'th')
        if (!i) td.scope='row'
        td.textContent=s
        tr.append(td)
      })
    }
    const c = Pieza.cifras(p)
    $('notaImpacto').textContent = c.co2
      ? 'El CO₂e y el agua son estimaciones. Fuente del peso textil · '+Expediente.fuente(p)+'.'
      : 'Falta el peso para estimar el impacto. Puedes compartir la historia igualmente.'
    $('firma').textContent = 'Firmar como '+(tipo === 'b' ? 'Taller de Mara' : 'Taller de Julián')
    $('credito').checked = p.credito
    $('mostrarImpacto').disabled = !c.textil && !c.co2
    $('mostrarImpacto').checked = p.mostrarImpacto && !$('mostrarImpacto').disabled
    $('errorQR').hidden = true
  }
  function opciones() {
    const p = ficha[tipo]
    p.credito = $('credito').checked
    p.mostrarImpacto = $('mostrarImpacto').checked
    listo = false
    guardar()
    progreso('revision')
  }
  function progreso(paso) {
    const actual = pasos.indexOf(paso)
    $('pasos').hidden = actual < 0
    $('reiniciar').hidden = $('instrucciones').hidden = actual < 0
    todos('button[data-paso]').forEach((b,i) => {
      b.disabled = i >= actual
      if (i === actual) b.setAttribute('aria-current','step')
      else b.removeAttribute('aria-current')
      b.querySelector('i').textContent = i < actual ? '✓' : i+1
    })
  }
  const ir = paso => { location.hash = paso }
  function verHistoria() {
    retorno = new URL(Pieza.enlace(ficha[tipo])).hash
    ir(retorno)
  }
  function render() {
    let paso = location.hash.slice(1) || 'proyecto'
    const taller = pasos.includes(paso)
    $('alternativa').hidden = $('atrasLector').hidden = true
    $('galeria').hidden = $('soporte').hidden = true
    Etiqueta.aviso('')
    if (taller) {
      if (!borrador) paso = 'proyecto'
      if (paso === 'etiqueta' && !listo) paso = 'revision'
      if (paso === 'etiqueta') {
        try {
          destino = Etiqueta.preparar(ficha[tipo])
          $('soporte').hidden = false
        } catch {
          paso = 'revision'
          Etiqueta.aviso('No se pudo crear el QR. Revisa la historia y vuelve a intentarlo.')
        }
      }
      if (paso !== 'etiqueta') {
        galeria(tipo,2)
        $('copias').replaceChildren()
      }
      if (paso === 'revision') revisar(ficha[tipo])
      // Evita dejar la URL en un paso todavía inaccesible en esta pestaña.
      if (location.hash && location.hash !== '#'+paso) history.replaceState(null,'','#'+paso)
    } else {
      paso = 'error'
      let publico
      try { publico = Pieza.leer(location.hash) } catch { /* Enlace incompleto o desconocido. */ }
      if (publico) {
        paso = 'lectura'
        galeria(publico.tipo,2)
        Historia.mostrar(publico,location.hash)
        $('atrasLector').hidden = retorno !== location.hash
      }
    }
    $('escena').dataset.paso = paso
    progreso(paso)
    todos('.escena > section').forEach(s => { s.hidden = s.id !== paso })
    const titulo = $(paso).querySelector('h1')
    document.title = titulo.textContent+' · Tracker Explore'
    window.scrollTo(0,0)
    titulo.focus({preventScroll:true})
  }

  $('formulario').oninput = e => {
    if (e.target.name === 'tipo') return
    e.target.setCustomValidity('')
    $('conteo').textContent = $('historia').value.length+' / 160'
    listo = false
    borrador = false
    $('errorFormulario').hidden = true
  }
  $('formulario').addEventListener('invalid',e => {
    if ($('tejido').contains(e.target)) $('tejido').open=true
  },true)
  todos('[name=tipo]').forEach(radio => radio.onchange = () => {
    const d = leerFormulario()
    try { ficha[tipo]=Pieza.validar(d) } catch { /* Mantén la última versión válida. */ }
    listo = borrador = false
    cargar(radio.value)
  })
  $('formulario').onsubmit = e => {
    e.preventDefault()
    const d = leerFormulario()
    for (const id of ['titulo','historia']) {
      if (!d[id]) {
        $(id).setCustomValidity('Escribe un texto para la historia.')
        $(id).reportValidity()
        return
      }
    }
    try { ficha[tipo] = Pieza.validar(d) } catch {
      $('errorFormulario').textContent = 'Revisa la fecha, los pesos y el texto del proyecto.'
      $('errorFormulario').hidden = false
      return
    }
    borrador = true
    listo = false
    guardar()
    ir('revision')
  }
  todos('button[data-paso]').forEach(b => b.onclick = () => ir(b.dataset.paso))
  $('editar').onclick = () => ir('proyecto')
  $('credito').onchange = $('mostrarImpacto').onchange = opciones
  $('generar').onclick = () => { listo = true; guardar(); ir('etiqueta') }
  $('vista').onclick = verHistoria
  $('regresar').onclick = () => ir('revision')
  $('copiar').onclick = () => Etiqueta.copiar(destino)
  $('zip').onclick = () => Etiqueta.zip(ficha[tipo])
  $('simular').onclick = verHistoria
  $('atrasLector').onclick = () => history.back()
  $('instrucciones').onclick = () => $('guia').showModal()
  $('reiniciar').onclick = () => { $('reset').returnValue=''; $('reset').showModal() }
  $('reset').onclose = () => {
    if ($('reset').returnValue !== 'borrar') return
    try {sessionStorage.removeItem(clave)} catch { /* Sin almacenamiento. */ }
    location.replace('index.html')
  }

  window.addEventListener('hashchange',render)
  if (!location.hash || pasos.includes(location.hash.slice(1))) restaurar()
  render()
})()
