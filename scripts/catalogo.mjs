import { lstat, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const raiz = fileURLToPath(new URL('../', import.meta.url))
export const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const escapar = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const texto = s => typeof s === 'string' && s.trim().length > 0
const formatear = new Intl.DateTimeFormat('es', { dateStyle:'medium', timeZone:'UTC' })

async function archivo(dir, ruta) {
  if (!texto(ruta) || !/^[a-zA-Z0-9_.\/-]+$/.test(ruta)) throw Error(`Ruta no válida en ${dir}`)
  let path = dir
  for (const parte of ruta.split('/')) {
    if (!parte || parte.startsWith('.')) throw Error(`Ruta no válida en ${dir}: ${ruta}`)
    path = join(path, parte)
    if ((await lstat(path)).isSymbolicLink()) throw Error(`Enlace simbólico en ${path}`)
  }
  if (!(await lstat(path)).isFile()) throw Error(`Falta el archivo ${path}`)
  return escapar(ruta)
}

async function ficha(base, id) {
  const dir = join(base, id)
  const ruta = await archivo(dir, 'ficha.json')
  const datos = JSON.parse(await readFile(join(dir, ruta), 'utf8'))
  for (const campo of ['titulo', 'tipo', 'resumen', 'fecha']) {
    if (!texto(datos[campo])) throw Error(`${id}: falta ${campo}`)
  }
  const { fecha, temas, claves = [], recursos = [], portada } = datos
  if (!/^\d{4}-\d\d-\d\d$/.test(fecha) || !Number.isFinite(Date.parse(fecha))
      || new Date(fecha).toISOString().slice(0, 10) !== fecha) throw Error(`${id}: fecha no válida`)
  if (!Array.isArray(temas) || !temas.length || !temas.every(texto)
      || !Array.isArray(claves) || !claves.every(texto) || !Array.isArray(recursos)) {
    throw Error(`${id}: revisa temas, claves y recursos`)
  }
  const baseURL = `exploraciones/${id}/`
  const enlace = baseURL + await archivo(dir, 'index.html')
  const imagen = portada ? `<img src="${baseURL}${await archivo(dir, portada)}" alt="">` : '<span aria-hidden="true">?</span>'
  const anexos = []
  for (const recurso of recursos) {
    if (!texto(recurso.texto)) throw Error(`${id}: falta el texto del recurso`)
    anexos.push(`<a href="${baseURL}${await archivo(dir, recurso.ruta)}">${escapar(recurso.texto)} <span aria-hidden="true">↗</span></a>`)
  }
  const etiquetas = temas.map(tema => `<li>${escapar(tema)}</li>`).join('')
  return { fecha, html: `<article data-claves="${escapar(claves.join(' '))}">
  <a class="portada" href="${enlace}" aria-label="Abrir ${escapar(datos.titulo)}" tabindex="-1">${imagen}</a>
  <div class="texto">
    <div class="meta"><span class="tipo">${escapar(datos.tipo)}</span><time datetime="${fecha}">${formatear.format(new Date(fecha))}</time></div>
    <h2><a href="${enlace}">${escapar(datos.titulo)} <span aria-hidden="true">↗</span></a></h2>
    <p>${escapar(datos.resumen)}</p>
    <ul class="temas" aria-label="Temas">${etiquetas}</ul>
    ${anexos.length ? `<div class="recursos">${anexos.join(' ')}</div>` : ''}
  </div>
</article>` }
}

export async function tarjetas(base) {
  const entradas = await readdir(base, { withFileTypes:true })
  const fichas = []
  for (const entrada of entradas) {
    if (!entrada.isDirectory()) continue
    if (!slug.test(entrada.name)) throw Error(`Nombre de carpeta no válido: ${entrada.name}`)
    fichas.push(await ficha(base, entrada.name))
  }
  return fichas.sort((a,b) => b.fecha.localeCompare(a.fecha)).map(f => f.html).join('\n')
}

export async function generar(repo = raiz) {
  const plantilla = await readFile(join(repo, 'plantillas/portada.html'), 'utf8')
  const lista = await tarjetas(join(repo, 'docs/exploraciones'))
  return plantilla.replace('<!-- EXPLORACIONES -->', () => lista)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pagina = await generar()
  const destino = join(raiz, 'docs/index.html')
  if (process.argv.includes('--check')) {
    if (pagina !== await readFile(destino, 'utf8')) throw Error('Actualiza el índice con node scripts/catalogo.mjs')
    console.log('Índice actualizado y archivos de las fichas verificados.')
  } else {
    await writeFile(destino, pagina)
    console.log('Se actualizó docs/index.html')
  }
}
