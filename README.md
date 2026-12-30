# Tracker Explore

[**Abrir la colección**](https://adriandgn.github.io/tracker-explore/) · [Guía para añadir una exploración](#añadir-una-exploración) · [Descargar el repositorio en ZIP](https://github.com/adriandgn/tracker-explore/archive/refs/heads/main.zip)

Biblioteca pública de investigación y descubrimiento de producto para Tracker. Reúne preguntas, evidencia, propuestas y pruebas de uso. La portada busca por título, resumen, tema y palabras clave. También permite combinar filtros por formato y tema.

## Primera línea de investigación

¿Qué necesita un taller para contar la historia de una pieza y entregar datos útiles a una tienda? El recorrido empieza en el análisis de soluciones, continúa con una propuesta de piloto y termina con escenas para contrastar con usuarios.

| Exploración | Qué encontrarás | Materiales |
| --- | --- | --- |
| [Pasaportes digitales de producto](https://adriandgn.github.io/tracker-explore/exploraciones/pasaportes-digitales/) | 58 fichas de CIRPASS-2 agrupadas en 56 análisis, 6 proyectos prioritarios y una revisión de compatibilidad. | [Comparativa en CSV](docs/exploraciones/pasaportes-digitales/alternativas.csv) |
| [Un QR por proyecto](https://adriandgn.github.io/tracker-explore/exploraciones/qr-expediente/) | Flujo propuesto, necesidades de datos y dos expedientes de muestra comprobados con el perfil genérico de Minespider. | [Kit para el piloto](docs/exploraciones/qr-expediente/kit-piloto.zip) |
| [Del taller a la tienda](https://adriandgn.github.io/tracker-explore/exploraciones/historias-del-taller/) | 10 historias y 30 viñetas. Las siete primeras representan el MVP y las tres últimas exploran ampliaciones. | [Guiones](docs/exploraciones/historias-del-taller/guiones.md) · [PDF](docs/exploraciones/historias-del-taller/storyboards.pdf) · [Láminas](docs/exploraciones/historias-del-taller/laminas) · [Ilustraciones](docs/exploraciones/historias-del-taller/imagenes) |

Los personajes y los datos de las muestras son ficticios. El QR de prueba del kit abre la metodología de Tracker. Las ilustraciones representan hipótesis de uso y sus códigos son decorativos. El expediente es una propuesta de producto y la validación del paquete no acredita conformidad regulatoria.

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
