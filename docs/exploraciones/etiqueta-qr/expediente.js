// Perfil core 0.1.0 de https://gitlab.com/minespider/dpp-package.minespider.com/-/blob/main/docs/FORMAT.md
globalThis.Expediente = (() => {
  const { validar, factores, cifras } = globalThis.Pieza
  const formato = new Intl.NumberFormat('es-ES',{maximumFractionDigits:6,minimumFractionDigits:2})
  const valor = (par,i,unidad) => par ? formato.format(par[i])+' '+unidad : 'Sin dato'
  const fecha = dia => dia.split('-').reverse().join('/')
  const texto = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const fuente = p => p.peso === null ? 'Sin dato' : p.tipo === 'r' && p.peso === 200 ? 'Catálogo simulado' : 'Taller'
  const metodo = p => p.tipo === 'b'
    ? 'El textil reutilizado corresponde al vaquero recuperado. Para estimar la producción evitada usamos el peso final del bolso, incluidas las asas y el forro.'
    : 'Usamos el peso de la camiseta reparada. Suponemos que se habría descartado y que la reparación evita comprar una equivalente.'
  function filas(p) {
    const c = cifras(p)
    return [[p.tipo === 'b' ? 'Textil reutilizado' : 'Textil conservado',c.textil,'kg'],
      ['CO₂e evitado',c.co2,'kg'],['Agua evitada',c.agua,'L']]
      .map(([nombre,par,unidad]) => [nombre,valor(par,0,unidad),valor(par,1,unidad)])
  }
  function ficha(p, instante, id) {
    const tabla = filas(p).map(([m,u,t]) => `<tr><th scope="row">${m}</th><td>${u}</td><td>${t}</td></tr>`).join('')
    const base = p.tipo === 'b' ? p.final : p.peso
    return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Expediente · ${texto(p.titulo)}</title>
<style>body{margin:6% auto;padding:0 5%;max-width:680px;font:16px/1.6 system-ui;color:#261f21;overflow-wrap:anywhere}
h1{line-height:1.1}b{color:#95113e}table{width:100%;text-align:right;border-collapse:collapse}
th:first-child{text-align:left}th,td{border-bottom:1px solid #ccc;padding:10px 3px}small{display:block;color:#575256}</style>
<main><b>Tracker · Expediente de demostración</b><h1>${texto(p.titulo)}</h1>
<p>${p.tipo === 'b' ? 'Transformación de vaqueros' : 'Reparación de camisetas'} · ${fecha(p.fecha)} · ${p.unidades} ${p.unidades === 1 ? 'pieza':'piezas'}</p>
<table><thead><tr><th>Indicador</th><th>Por pieza</th><th>Proyecto</th></tr></thead><tbody>${tabla}</tbody></table>
<h2>Cómo se interpretan los datos</h2>
<p>${metodo(p)} Fuente del peso textil · ${fuente(p)}. ${p.minutos ? 'Tiempo total de reparación · '+p.minutos+' min.':''}</p>
<p>${base ? 'Base de la estimación · '+base+' g por pieza.' : 'Sin dato de peso para estimar la producción evitada.'}
Los valores de CO₂e y agua son estimaciones ilustrativas. Se usan 22,3 kg de CO₂e y 23 800 L por kg de producción evitada.</p>
<small>Copia del proyecto en UTC · ${instante}<br>${id}</small>
<p>Esta copia se conserva aunque el proyecto cambie. Consulta dpp.json para ver los datos y manifest.json para comprobar los archivos.</p></main></html>`
  }

  function datos(p, passportId, capturedAt) {
    const b = p.tipo === 'b'
    const project = {name:p.titulo, unitsProduced:p.unidades, productionDate:p.fecha,
      category:b ? 'Bolsos':'Camisetas', projectType:b ? 'UPCYCLING':'REPAIR'}
    if (b) Object.assign(project, {finalPieceWeightGrams:p.final, recoveredGramsPerUnit:p.peso, material:'Vaqueros'})
    else project.repairDetail = {weightGramsPerPiece:p.peso,repairTimeMinutes:p.minutos,
      weightSource:p.peso === null ? null : p.peso === 200 ? 'CATALOG':'CREATOR'}
    const {textil,co2,agua} = cifras(p)
    const results = {}
    if (textil) Object.assign(results,{textileKgPerUnit:textil[0],textileKgProduction:textil[1]})
    if (co2) Object.assign(results,{estimatedCo2KgPerUnit:co2[0],estimatedCo2KgProduction:co2[1],
      estimatedWaterLPerUnit:agua[0],estimatedWaterLProduction:agua[1]})
    const calculation = { assumption:metodo(p), calculatedAt:capturedAt, weightSource:fuente(p),
      versionKey:'prototipo-1', impactBasis:b ? 'FINISHED_PIECE':'REPAIRED_PIECE',
      factors:{co2eKgPerTextileKg:factores.co2,waterLitersPerTextileKg:factores.agua},results }
    return { passportId, data:{isDemo:true,recordVersion:'1.0',scope:'PROJECT',project,
      summaryResource:'urn:dpp-package:resource:ficha'}, extensions:{'community.rived.tracker':{calculation}} }
  }

  // Los objetos de este formato usan claves ASCII fijas y números finitos.
  const json = dato => JSON.stringify(dato, (_,v) => v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k,v[k]])) : v)
  const uuid = () => 'urn:uuid:' + crypto.randomUUID()
  async function archivos(p) {
    validar(p)
    const capturedAt = new Date().toISOString()
    const passportId = uuid(), id = uuid()
    const files = {}
    const entries = []
    const bytes = s => new TextEncoder().encode(s)
    async function incluir(path,role,contenido,mediaType='application/json') {
      const file = bytes(contenido)
      files[path] = file
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',file))
      const sha256 = Array.from(hash,n => n.toString(16).padStart(2,'0')).join('')
      entries.push({path,role,mediaType,sha256,byteLength:file.length})
    }
    await incluir('README.md','readme','# Expediente de demostración\n\nAbre resources/ficha.html para leer el resumen sin conexión. El manifiesto permite comprobar la integridad de la copia. Los identificadores son locales a esta demostración.\n','text/markdown; charset=utf-8')
    await incluir('dpp.json','dpp',json(datos(p,passportId,capturedAt)))
    await incluir('events.json','events',json({events:[]}))
    await incluir('relations.json','relations',json({relations:[]}))
    await incluir('resources/ficha.html','resource',ficha(p,capturedAt,id),'text/html')
    const {role,...recurso} = entries.at(-1)
    files['manifest.json'] = bytes(json({ format:'portable-dpp-package',formatVersion:'0.1.0',
      profile:{id:'core',version:'0.1.0'}, producer:{name:'Tracker Explore · Prototipo'},
      partial:false,packageId:uuid(),createdAt:new Date().toISOString(),snapshot:{id,capturedAt,passportId},
      entries,resources:[{...recurso,id:'ficha',originalFilename:'ficha.html'}] }))
    return files
  }
  return { archivos, filas, fecha, fuente, metodo }
})()
