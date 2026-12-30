# Decisión propuesta 01 · Una referencia estable por proyecto

**Estado** · Propuesta para el piloto de Tracker V2, 30 de diciembre de 2026

**Base** · Revisión local `9b41a73`, propuesta del expediente y [prototipo interactivo](https://adriandgn.github.io/tracker-explore/exploraciones/etiqueta-qr/).

## Problema

Un taller imprime una etiqueta para tres bolsos. Después corrige el relato y la cantidad de material aprovechado. En la feria se debe leer el trabajo publicado más reciente. La tienda, en cambio, necesita conservar el expediente tal como lo recibió. Las tres etiquetas comparten un proyecto. Identificar devoluciones por unidad queda fuera de este piloto.

## Decisión

1. Imprimir exclusivamente una URL HTTPS bajo un dominio que controle Tracker. Su forma será `/q/{code}`. El código opaco se emite una sola vez, separado del título, la versión y los datos de la pieza.
2. Asociar el código a `ProductProduction.productId` en la base de datos. Cada lectura comprueba que siga publicado. Responder con un [307 temporal](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/307) al nombre de ruta vigente, `/p/{slug}/etiqueta`. La vista final vuelve a exigir publicación y etiqueta activa. Aplicar [no-store](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.5) a ambos saltos, errores incluidos. Imprimir y compartir siempre la URL corta.
3. Reutilizar la galería y las cifras existentes en una vista específica. En la publicación general se muestran perfil, impacto y, según el caso, tiempo de reparación. La etiqueta requiere su propia selección de campos. Filtrar en el servidor antes de preparar HTML, metadatos o datos para el navegador.
4. Capturar un expediente por descarga. El identificador de pasaporte es la URL corta estable. La identidad y la fecha de cada copia son independientes. Una modificación posterior no altera los archivos entregados.

## Esquema lógico propuesto

| Campo de ProjectLabel | Regla |
| --- | --- |
| code | Clave primaria de texto, 16 bytes aleatorios generados en el servidor y expresados como 22 caracteres Base64URL sin relleno. Nunca reasignar ni reciclar. |
| productId | Relación opcional y única con ProductProduction. Usar [SetNull](https://www.prisma.io/docs/orm/v6/prisma-schema/data-model/relations/referential-actions#setnull) al eliminar. Un registro desvinculado queda reservado y deja de resolver. |
| showCredit, showImpact | Dos booleanos inicialmente desactivados. Cambian lo que muestra la etiqueta para todas las copias impresas de ese proyecto. |
| revision | Entero para controlar cambios concurrentes de preferencias. Aumenta solo al cambiar su valor efectivo. |
| createdAt, updatedAt | Fechas de emisión y de cambio de preferencias. Emitir la etiqueta no debe modificar la fecha de edición del proyecto. |

La relación inversa es opcional. Aplicar una migración aditiva sin regenerar proyectos ni emitir códigos en masa. La etiqueta se crea bajo demanda en el primer uso confirmado de cualquier salida. La lectura pública jamás crea registros.

## Consistencia y acceso

- Preparar la vista previa desde los datos publicados. Su versión incluye campos relevantes, preferencias actuales, fechas, fotos y créditos permitidos, insumos, resultados y versión del método. Ordenar las colecciones y normalizar decimales y fechas. Excluir enlaces temporales, hora de descarga y código todavía inexistente.
- Al confirmar, recuperar la identidad de la sesión, bloquear la suplantación y verificar titularidad, publicación y versión dentro de una transacción corta. Si cambia un dato pertinente, devolver conflicto y pedir una revisión nueva.
- Resolver dos solicitudes equivalentes por la unicidad de producto. Tras una carrera, releer en otra transacción y devolver el mismo código cuando el contenido y las preferencias coincidan. Ante preferencias incompatibles devolver conflicto. Solo una colisión de código con otro registro permite sortear otro código. Acotar reintentos y registrar el fallo sin el identificador público.
- Al editar, mostrar únicamente la última publicación confirmada. Si el proyecto pasa realmente a borrador o archivo, devolver un 404 genérico y conservar el código. Al restaurar sigue en borrador. Avisar antes de republicar porque revive la misma etiqueta. Un duplicado comienza sin referencia.
- La firma opcional corresponde al nombre público elegido en Tracker. Desactivar firma o impacto en la etiqueta no modifica la publicación general ni retira copias anteriores. Mostrar ese alcance al titular y ofrecer archivar el proyecto cuando sea necesario.
- La vista de lectura excluye sesiones, descargas privadas, duración del trabajo y datos de borradores. Un QR es compartible y no prueba autoría ni propiedad de una pieza.

## Alternativas evaluadas

| Opción | Ventaja | Motivo para descartarla en este piloto |
| --- | --- | --- |
| Conservar el fragmento `#p1` | El prototipo funciona en GitHub Pages sin base de datos. | Cada código conserva el relato original. El [fragmento](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment) se procesa en el navegador. El servidor no puede convertir esos enlaces en publicaciones de Tracker por sí solo. |
| Imprimir directamente `/p/{slug}` | Menos trabajo y un solo salto. | Depende de una ruta con nombre, mezcla la vista general con los controles de la etiqueta y dificulta cambiar de destino. |
| Resolver y mostrar en `/q/{code}` con respuesta 200 | Elimina un salto y conserva la dirección en pantalla. | Es una alternativa viable si el salto perjudica la lectura. Se prioriza aislar la referencia física de la interfaz para poder cambiar esta última sin reimprimir. |
| QR por unidad | Permite identificar cada reparación o devolución. | Exige pieza física, numeración, vínculos e historial por unidad. El piloto solo dispone de proyectos con cantidad. |

## Consecuencias y recuperación

La permanencia requiere conservar el dominio, HTTPS, la ruta, las asociaciones y sus copias de seguridad. Tras cambiar de proveedor se conserva el dominio anterior o se mantiene un reenviador que respete códigos y estados. Si falla la base de datos, devolver 503 temporal. Si una publicación deja de ser pública, devolver 404 sin nombre, imagen o destino anterior.

Apagar primero las nuevas emisiones y exportaciones, manteniendo el lector con su última versión segura. Ante exposición de información restringida, suspender también la lectura afectada. Conservar la tabla y ensayar la restauración. Reconciliar eliminaciones y archivos posteriores a la copia de seguridad antes de reabrir el acceso.

Los QR de la demo siguen siendo muestras. Para migrar un caso de prueba, el titular revisa o recrea el proyecto en Tracker y emite una etiqueta de producción una vez. No importar automáticamente enlaces de terceros.

[Plan, tareas y criterios de salida](https://adriandgn.github.io/tracker-explore/exploraciones/de-prototipo-a-mvp/)
