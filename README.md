# Tracker Explore

[**Abrir la colección**](https://adriandgn.github.io/tracker-explore/) · [Guía para añadir una exploración](#añadir-una-exploración) · [Descargar el repositorio en ZIP](https://github.com/adriandgn/tracker-explore/archive/refs/heads/main.zip)

Biblioteca pública de investigación y descubrimiento de producto para Tracker. Reúne preguntas, evidencia, propuestas y pruebas de uso. La portada busca por título, resumen, tema y palabras clave. También permite combinar filtros por formato y tema.

## Primera línea de investigación

¿Qué necesita un taller para contar la historia de una pieza y entregar datos útiles a una tienda? El recorrido empieza en el análisis de soluciones, continúa con una propuesta de piloto y ofrece escenas y un prototipo para contrastar con usuarios.

| Exploración | Qué encontrarás | Materiales |
| --- | --- | --- |
| [Pasaportes digitales de producto](https://adriandgn.github.io/tracker-explore/exploraciones/pasaportes-digitales/) | 58 fichas de CIRPASS-2 agrupadas en 56 análisis, 6 proyectos prioritarios y una revisión de compatibilidad. | [Comparativa en CSV](docs/exploraciones/pasaportes-digitales/alternativas.csv) |
| [Un QR por proyecto](https://adriandgn.github.io/tracker-explore/exploraciones/qr-expediente/) | Flujo propuesto, necesidades de datos y dos expedientes de muestra comprobados con el perfil genérico de Minespider. | [Kit para el piloto](docs/exploraciones/qr-expediente/kit-piloto.zip) |
| [Del taller a la tienda](https://adriandgn.github.io/tracker-explore/exploraciones/historias-del-taller/) | 10 historias y 30 viñetas. Las siete primeras representan el MVP y las tres últimas exploran ampliaciones. | [Guiones](docs/exploraciones/historias-del-taller/guiones.md) · [PDF](docs/exploraciones/historias-del-taller/storyboards.pdf) · [Láminas](docs/exploraciones/historias-del-taller/laminas) · [Ilustraciones](docs/exploraciones/historias-del-taller/imagenes) |
| [Del taller al escaneo](https://adriandgn.github.io/tracker-explore/exploraciones/etiqueta-qr/) | Prototipo interactivo. Edita un proyecto, elige qué publicar, genera su etiqueta y escanea la historia. | [QR de los bolsos](docs/exploraciones/etiqueta-qr/bolsos-qr.png) · [Historia de ejemplo](https://adriandgn.github.io/tracker-explore/exploraciones/etiqueta-qr/#p1.WyJiIix7fV0) |
| [Del prototipo a Tracker V2](https://adriandgn.github.io/tracker-explore/exploraciones/de-prototipo-a-mvp/) | Plan de implementación. Simula cinco estados del mismo QR y compara lo publicado con una copia ya descargada. | [10 tareas en CSV](docs/exploraciones/de-prototipo-a-mvp/plan-trabajo.csv) · [Decisión técnica propuesta](docs/exploraciones/de-prototipo-a-mvp/decision-qr.md) |

Los personajes y los datos de las muestras son ficticios. El QR del kit de la propuesta inicial abre la metodología de Tracker. El QR del prototipo abre la historia de la pieza. Las ilustraciones representan hipótesis de uso y sus códigos son decorativos. El expediente es una propuesta de producto y la validación del paquete no acredita conformidad regulatoria.

## Probar la etiqueta y el expediente

1. Abre [el prototipo](https://adriandgn.github.io/tracker-explore/exploraciones/etiqueta-qr/) y elige los bolsos de denim o las camisetas reparadas. Cambia la historia o las cantidades y pulsa **Crear expediente**.
2. Revisa las cifras por pieza y del proyecto. Configura la firma y los datos de impacto. En la vista previa puedes comprobar el resultado antes de generar la etiqueta.
3. Pulsa **Generar QR**. Puedes descargar el código en PNG, imprimir una etiqueta por pieza, copiar la dirección o descargar el expediente. Abre `resources/ficha.html` dentro del ZIP descomprimido para conservar la ficha sin conexión.
4. Escanea el QR con la cámara de otro móvil. **Simular escaneo** abre la misma historia en el navegador. El botón para volver al taller solo se muestra durante la simulación o la vista previa.

Cada QR representa un proyecto entero. Los datos públicos se incluyen en el [fragmento de la URL](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment). Quien reciba el enlace puede copiar o modificar los datos. No hay cuentas ni registro central. Al cambiar una historia hay que imprimir el nuevo código. Las etiquetas anteriores conservan la versión que se compartió. Usa exclusivamente datos ficticios.

El ZIP es una copia independiente para el taller. Incluye las cifras aunque se oculten en el QR. El tiempo de reparación nunca se incorpora al enlace. Para reproducir las comprobaciones y conocer las bibliotecas, consulta las [notas del prototipo](scripts/etiqueta/README.md).

## Plan de implementación en Tracker V2

[Consultar el plan](https://adriandgn.github.io/tracker-explore/exploraciones/de-prototipo-a-mvp/). La propuesta reserva una URL por proyecto y consulta la publicación vigente con cada escaneo. La vista de etiqueta respeta las preferencias del taller, mientras el ZIP conserva la captura entregada. El plan incluye un inventario del código, contratos, dependencias, estimaciones y criterios de aceptación. Las rutas propuestas aún no están implementadas en Tracker V2.

## Añadir una exploración

Para leer la colección basta con abrir `docs/index.html` en el navegador. Para mantener el índice, usa Node.js 22 o superior. Los scripts solo usan módulos incluidos en Node.

1. Desde la raíz del repositorio, crea una carpeta y sus dos archivos de partida. Elige un nombre corto y estable para la URL.

   ```sh
   node scripts/nueva.mjs reparaciones-en-ferias "¿Qué necesitan los talleres en una feria?"
   ```

2. Completa `docs/exploraciones/reparaciones-en-ferias/index.html` con la investigación. También puedes reemplazarlo por un informe HTML propio. Guarda imágenes, tablas y archivos descargables dentro de esa carpeta. Usa rutas relativas para que funcionen en GitHub Pages y sin conexión.
3. Edita `ficha.json`. Los temas y formatos se incorporan a los filtros al regenerar el índice. Este ejemplo incluye una portada y un anexo opcionales. Omítelos si todavía no tienes esos archivos.

   ```json
   {
     "titulo": "Reparaciones en ferias",
     "resumen": "¿Qué información necesita el taller al recibir una prenda?",
     "tipo": "Entrevistas",
     "fecha": "2026-12-30",
     "temas": ["Talleres", "Reparación"],
     "claves": ["recepción", "arreglos", "prendas"],
     "portada": "portada.svg",
     "recursos": [{"texto": "Guía de entrevista", "ruta": "guia.pdf"}]
   }
   ```

4. Regenera la portada y comprueba la colección antes de subirla.

   ```sh
   node scripts/catalogo.mjs
   node scripts/catalogo.mjs --check
   node --test
   ```

5. Abre `docs/index.html`, busca el nuevo título y comprueba las descargas. Incluye la carpeta nueva y `docs/index.html` en el mismo cambio. Al publicar los cambios en `main`, GitHub Pages sirve el contenido de `/docs`.

## Estructura y mantenimiento

- [Plantilla de investigación](plantillas/exploracion.html) con pregunta, contexto, fuentes, evidencia, alternativas y criterio de decisión.
- [Plantilla de portada](plantillas/portada.html) y [estilos del sitio](docs/assets/explore.css). El generador reemplaza `docs/index.html`, por lo que las modificaciones permanentes del diseño se hacen en la plantilla.
- [Generador](scripts/catalogo.mjs) que ordena las fichas por fecha, valida los archivos y señala entradas incompletas. El título, resumen, tipo, fecha y al menos un tema son obligatorios.
- [Pruebas](test) para la creación de exploraciones y la integridad del índice. Las búsquedas se ejecutan localmente en el navegador.

Todo el repositorio es público, también los archivos fuera de `docs`. Publica únicamente materiales autorizados y datos anonimizados o sintéticos. Mantén fuera del repositorio las transcripciones privadas, credenciales y enlaces de acceso temporal.

Las fuentes Manrope y Space Grotesk se distribuyen con sus [licencias OFL](docs/assets/fonts). Cada estudio conserva sus fuentes de referencia.
