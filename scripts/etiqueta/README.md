# Prototipo de expediente y etiqueta

La exploración está en [docs/exploraciones/etiqueta-qr](../../docs/exploraciones/etiqueta-qr/). Los archivos estáticos funcionan sin instalar paquetes. La página puede abrirse desde el disco y la simulación no requiere red. El QR apunta a la URL pública de GitHub Pages, así que para escanearlo en otro equipo hace falta conexión.

## Enlace de demostración

El fragmento `#p1.` va seguido de un par JSON en UTF-8 y base64url sin relleno. Contiene el tipo de ejemplo (`b` para bolsos o `r` para reparación) y los cambios respecto de los valores de la versión 1. Los enlaces no son secretos ni están firmados. El lector comprueba los datos y presenta el relato como texto.

| Claves | Qué incluyen |
| --- | --- |
| `t`, `h`, `u`, `f` | Título, historia, unidades y fecha del trabajo |
| `c` | Mostrar el crédito del taller de ejemplo |
| `i` | Mostrar el impacto disponible |
| `p`, `a` | Gramos de textil por pieza y peso final de la transformación. Se omiten si se desactiva el impacto |

Para conservar las etiquetas ya impresas, mantén los valores iniciales, la lectura y los factores de `p1`. Usa un prefijo nuevo para cambios incompatibles. En producción, el identificador de un proyecto debe resolverse en el servidor, como se explica en la [propuesta](../../docs/exploraciones/qr-expediente/index.html).

La versión del taller se guarda en la sesión de la pestaña al crear el expediente. Reiniciar borra ese borrador. El expediente se genera en el dispositivo e incluye los datos técnicos aunque el taller oculte las cifras de la historia. Cada descarga tiene identificadores de demostración propios. El manifiesto corresponde al perfil genérico `core 0.1.0` del [formato de Minespider](https://gitlab.com/minespider/dpp-package.minespider.com). La validación del archivo no certifica el producto.

## Verificación

Desde la raíz, ejecuta `node --test` y `node scripts/catalogo.mjs --check`. Para probar el flujo en local, abre `docs/index.html` o usa `python3 -m http.server 8080 --bind 127.0.0.1 --directory docs`.

- Cambia la cantidad a cuatro y confirma 0,30 kg por bolso y 1,20 kg en el proyecto. Descarga el PNG y comprueba que la impresión contiene cuatro copias del mismo QR.
- Abre la dirección leída por la cámara en una ventana aparte. Comprueba que se puede ver la historia y que no aparecen el editor ni el botón del ZIP.
- En la reparación, oculta la firma y las cifras. Comprueba la vista previa y el escaneo. El tiempo total solo debe figurar en la copia del taller.
- Deja el peso final en blanco. La ficha debe conservar el textil reutilizado y omitir las estimaciones sin base.
- Abre la ficha del ZIP sin red. Valida el archivo con `validatePackage` de `@minespider/dpp-package` 0.1.5 en Node 22 o superior.

## Actualización opcional de bibliotecas

Solo es necesario reconstruir `vendor.js` si cambian las dependencias o el empaquetador. Desde esta carpeta, usa `npm ci --ignore-scripts`, `npm audit` y `npm run build`. Revisa los cambios en el archivo de bloqueo y en las [licencias](../../docs/exploraciones/etiqueta-qr/licencias.txt).

- [node-qrcode](https://github.com/soldair/node-qrcode/tree/v1.5.4#createtext-options) calcula la matriz local con corrección M. Se conservan cuatro módulos blancos por lado.
- [fflate](https://github.com/101arrowz/fflate#usage) crea el ZIP a partir de los bytes inventariados en el manifiesto.
- [esbuild](https://esbuild.github.io/api/#bundle) prepara el paquete local de navegador. Las dependencias de desarrollo quedan fuera del sitio.
