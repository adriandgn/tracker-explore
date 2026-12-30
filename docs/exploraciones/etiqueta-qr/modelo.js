// Contrato p1. Mantener congelados estos valores al publicar nuevas versiones.
globalThis.Pieza = (() => {
  const base = 'https://adriandgn.github.io/tracker-explore/exploraciones/etiqueta-qr/'
  const muestras = {
    b: { tipo:'b', titulo:'Bolsos de denim', unidades:3, fecha:'2026-12-10', peso:300, final:340,
      historia:'Recuperamos los bolsillos de unos vaqueros gastados. Los cosimos al frente de cada bolso para que siguieran guardando pequeñas cosas.' },
    r: { tipo:'r', titulo:'Camisetas con el bajo reparado', unidades:2, fecha:'2026-12-15', peso:200, final:null,
      historia:'El bajo se había descosido. Retiramos los hilos sueltos y reforzamos el borde con una costura de color para volver a usar las camisetas.' }
  }
  function comprobar(ok) {
    if (!ok) throw new Error('Revisa los datos del proyecto.')
  }
  function ejemplo(tipo) {
    comprobar(tipo === 'b' || tipo === 'r')
    return { ...muestras[tipo], credito:true, mostrarImpacto:true, minutos:tipo === 'r' ? 45 : null }
  }
  const numero = (n, tope) => Number.isInteger(n) && n > 0 && n <= tope
  const texto = (s, tope) => typeof s === 'string' && s.trim().length && s.length <= tope
    && !/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(s.replace(/[\n\r]/g,''))
  function validar(p) {
    comprobar(p && (p.tipo === 'b' || p.tipo === 'r'))
    comprobar(texto(p.titulo,48) && texto(p.historia,160) && numero(p.unidades,99))
    comprobar(typeof p.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.fecha)
      && p.fecha >= '1900-01-01' && Number.isFinite(Date.parse(p.fecha))
      && new Date(p.fecha).toISOString().slice(0,10) === p.fecha)
    comprobar(p.peso === null || numero(p.peso,10000))
    comprobar(p.final === null || (p.tipo === 'b' && numero(p.final,10000)))
    comprobar(p.minutos == null || (p.tipo === 'r' && numero(p.minutos,1440)))
    comprobar(typeof p.credito === 'boolean' && typeof p.mostrarImpacto === 'boolean')
    return p
  }

  // Los pesos están en gramos por unidad. Factores ilustrativos del estudio.
  const factores = Object.freeze({co2:22.3, agua:23800})
  function cifras(p) {
    const base = p.tipo === 'b' ? p.final : p.peso
    const par = (g, k) => g === null ? null : [1,p.unidades].map(n => +(g * n * k / 1000).toFixed(6))
    return { textil:par(p.peso,1), co2:par(base,factores.co2), agua:par(base,factores.agua) }
  }

  // Lista cerrada de campos compartibles. El tiempo de reparación es solo para el expediente.
  const campos = { t:'titulo', h:'historia', u:'unidades', f:'fecha', c:'credito',
    i:'mostrarImpacto', p:'peso', a:'final' }
  const esPeso = k => k === 'p' || k === 'a'
  function enlace(datos) {
    const p = validar(datos)
    const cambios = {}
    const origen = ejemplo(p.tipo)
    for (const [k,campo] of Object.entries(campos)) {
      if (esPeso(k) && !p.mostrarImpacto) continue
      if (p[campo] !== origen[campo]) cambios[k] = p[campo]
    }
    const bytes = new TextEncoder().encode(JSON.stringify([p.tipo,cambios]))
    const token = btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
    return base + '#p1.' + token
  }
  function leer(hash) {
    comprobar(/^#p1\.[a-zA-Z0-9_-]{1,1080}$/.test(hash))
    const bin = atob(hash.slice(4).replaceAll('-','+').replaceAll('_','/'))
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0))
    const datos = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
    comprobar(Array.isArray(datos) && datos.length === 2)
    const [tipo,cambios] = datos
    const origen = ejemplo(tipo)
    comprobar(cambios && Object.getPrototypeOf(cambios) === Object.prototype
      && Object.keys(cambios).every(k => Object.hasOwn(campos,k)))
    const p = { tipo }
    for (const [k,campo] of Object.entries(campos)) {
      p[campo] = Object.hasOwn(cambios,k) ? cambios[k] : origen[campo]
    }
    if (!p.mostrarImpacto) p.peso = p.final = null
    return validar(p)
  }

  return { ejemplo, validar, cifras, factores, enlace, leer }
})()
