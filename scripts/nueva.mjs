import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { escapar, raiz, slug } from './catalogo.mjs'

export async function nueva(repo, id, titulo) {
  if (!id || !slug.test(id)) throw Error('Usa un nombre de carpeta en minúsculas con números y guiones.')
  if (!titulo?.trim()) throw Error('Falta el título de la exploración.')
  const dir = join(repo, 'docs/exploraciones', id)
  const plantilla = await readFile(join(raiz, 'plantillas/exploracion.html'), 'utf8')
  const datos = {
    titulo: titulo.trim(),
    resumen: 'Describe la pregunta, quién tiene el problema y qué se aprendió.',
    tipo: 'Estudio',
    fecha: new Date().toISOString().slice(0, 10),
    temas: ['Producto'],
    claves: [],
    recursos: []
  }
  const html = plantilla.replaceAll('{{titulo}}', () => escapar(datos.titulo))
    .replaceAll('{{fecha}}', datos.fecha)
  await mkdir(dir)
  await writeFile(join(dir, 'index.html'), html, { flag:'wx' })
  await writeFile(join(dir, 'ficha.json'), JSON.stringify(datos, null, 2) + '\n', { flag:'wx' })
  return dir
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const dir = await nueva(raiz, process.argv[2], process.argv.slice(3).join(' '))
    console.log(`Carpeta creada en ${dir}`)
    console.log('Completa index.html y ficha.json. Después ejecuta node scripts/catalogo.mjs')
  } catch (error) {
    console.error(error.code === 'EEXIST' ? 'La exploración ya existe. Elige otro nombre de carpeta.' : error.message)
    process.exitCode = 1
  }
}
