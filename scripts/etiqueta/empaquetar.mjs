import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const carpeta = fileURLToPath(new URL('../../docs/exploraciones/etiqueta-qr/',import.meta.url))
const licencias = ['qrcode/license','dijkstrajs/LICENSE.md','fflate/LICENSE']
const creditos = await Promise.all(licencias.map(async ruta => {
  const marca = ruta.split('/')[0]
  const texto = await readFile('node_modules/'+ruta, 'utf8')
  return marca + '\n' + texto.replace(/[ \t]+$/gm,'').trim()
}))
await writeFile(carpeta+'licencias.txt',creditos.join('\n\n')+'\n')

// https://esbuild.github.io/api/#bundle
await build({
  bundle:true, minify:true, platform:'browser', format:'iife', target:'es2020',
  outfile:carpeta+'vendor.js',
  banner:{js:'/*! qrcode, dijkstrajs y fflate · MIT · Ver licencias.txt */'},
  stdin:{resolveDir:process.cwd(),contents:`
    import QRCode from "qrcode/lib/core/qrcode.js"
    import { zipSync } from "fflate"
    // https://github.com/soldair/node-qrcode/tree/v1.5.4#createtext-options
    // https://github.com/101arrowz/fflate#usage
    globalThis.Herramientas = {
      qr: url => QRCode.create(url,{errorCorrectionLevel:"M"}).modules,
      zip: files => zipSync(files, {level:0})
    }`}
})
