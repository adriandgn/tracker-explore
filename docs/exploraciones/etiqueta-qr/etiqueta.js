globalThis.Etiqueta = (() => {
  const porId = id => document.getElementById(id)
  function imagen(url) {
    const {size,data} = Herramientas.qr(url)
    const escala = 14
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = (size + 8) * escala
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle = '#000'
    for (let y=0;y<size;y++) {
      for (let x=0;x<size;x++) {
        if (data[y*size+x]) ctx.fillRect((x+4)*escala,(y+4)*escala,escala,escala)
      }
    }
    return canvas.toDataURL('image/png')
  }

  function preparar(p) {
    const url = Pieza.enlace(p)
    const codigo = porId('codigo')
    codigo.src = imagen(url)
    porId('etiquetaTitulo').textContent = p.titulo
    porId('alcance').textContent = p.unidades === 1
      ? 'El código abre la historia de este proyecto de una pieza.'
      : 'Un mismo QR para las ' + p.unidades + ' piezas. Imprime una copia para cada una.'
    porId('cantidad').textContent = p.unidades === 1 ? '1 copia' : p.unidades+' copias'
    const copias = porId('copias')
    copias.replaceChildren()
    for (let i=0;i<p.unidades;i++) {
      const tag = document.querySelector('#soporte .tarjeta').cloneNode(true)
      tag.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'))
      copias.append(tag)
    }
    return url
  }
  function descargar(href,nombre) {
    const a = document.createElement('a')
    a.href = href
    a.download = nombre
    document.body.append(a)
    a.click()
    a.remove()
  }
  let reloj
  function aviso(s) {
    clearTimeout(reloj)
    porId('aviso').textContent = s
    if (s) reloj = setTimeout(() => {porId('aviso').textContent=''},5000)
  }
  async function copiar(url) {
    try {
      await navigator.clipboard.writeText(url)
      aviso('Enlace copiado')
    } catch {
      porId('alternativa').hidden = false
      const input = porId('url')
      input.value = url
      input.focus()
      input.select()
    }
  }
  async function zip(p) {
    const boton = porId('zip')
    boton.disabled = true
    try {
      const archivos = await Expediente.archivos(p)
      const blob = new Blob([Herramientas.zip(archivos)], {type:'application/zip'})
      const url = URL.createObjectURL(blob)
      descargar(url, 'expediente-'+p.tipo+'-'+p.fecha+'.zip')
      setTimeout(() => URL.revokeObjectURL(url),60000)
    } catch {
      aviso('No se pudo preparar el ZIP. Vuelve a intentarlo en la web pública con HTTPS.')
    } finally { boton.disabled = false }
  }
  porId('png').onclick = () => descargar(porId('codigo').src, 'historia-qr.png')
  porId('imprimir').onclick = () => window.print()
  return { preparar, zip, copiar, aviso }
})()
