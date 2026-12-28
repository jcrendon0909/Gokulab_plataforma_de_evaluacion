# ReStart — diseño de captación voluntaria y seguimiento

**Estado:** especificación técnica para revisión; no habilita tratamiento de datos personales.
**Objetivo:** permitir que una persona solicite seguimiento humano después de completar el diagnóstico, sin condicionar ni identificar el diagnóstico gratuito.

## 1. Flujo aprobado para implementación futura
1. La persona completa el diagnóstico. El navegador calcula los resultados en memoria.
2. Se muestra el resultado y una opción secundaria: “Quiero recibir orientación personalizada”.
3. Si no solicita seguimiento, puede finalizar sin proporcionar datos.
4. Si lo solicita, se presenta un formulario de contacto mínimo y el aviso de privacidad aplicable antes del envío.
5. El envío solo se habilitará cuando el responsable haya aprobado el aviso, finalidades, consentimiento, conservación, proveedores y procedimiento de atención de derechos.
6. Hasta entonces, el formulario de seguimiento no debe enviar datos a API, MongoDB, analítica, logs ni servicios de terceros.

## 2. Campos mínimos propuestos
### Persona adulta
- Nombre: obligatorio para dirigir la atención.
- Correo electrónico: obligatorio; identificador principal normalizado (trim + minúsculas).
- WhatsApp/teléfono: opcional y solo si la persona elige ese canal.
- Solicitud de seguimiento: acción voluntaria explícita.
- Consentimiento para la finalidad primaria de responder la solicitud: separado, no premarcado, con versión del aviso y fecha/hora una vez que el backend reciba el consentimiento.

No solicitar fecha de nacimiento completa, domicilio, documentos escolares ni datos adicionales en este primer contacto. La edad/ruta del diagnóstico no debe copiarse al registro comercial salvo que se justifique y apruebe expresamente.

### Adolescente / menor de edad
No reutilizar el formulario de adultos ni asumir que una casilla confirma representación legal. Antes de diseñar o habilitar esta ruta, el responsable y asesoría jurídica deben definir si se permitirá seguimiento directo o solo contacto con madre/padre/tutor; cómo se verificará identidad y representación; qué datos son estrictamente necesarios; el texto, evidencia y alcance de la autorización; y si se excluye temporalmente el seguimiento de menores.

**Salvaguarda inicial:** no recopilar datos de contacto del adolescente en esta etapa. Mantener el diagnóstico local y no mostrar un envío de seguimiento para menores hasta resolver y aprobar el mecanismo.

## 3. Modelo MongoDB propuesto (solo después de autorización)
Colección separada: restart_leads. No mezclar el lead con la colección de resultados del Assessment Lab.

Campos iniciales:
- _id: ObjectId.
- leadType: adult (la ruta de menores queda fuera de alcance inicial).
- name: nombre proporcionado.
- emailNormalized: correo normalizado; índice para búsquedas y deduplicación controlada.
- phone: opcional, solo si se eligió WhatsApp.
- preferredChannel: email o whatsapp.
- requestType: restart_follow_up.
- consent: noticeVersion, purpose, acceptedAt, source.
- status: new, contacted, closed.
- createdAt, updatedAt.

No guardar respuestas, puntuaciones ni perfil académico en el lead por defecto. Si en una fase posterior se necesita relacionar el resultado pedagógico con la solicitud, definirlo como finalidad separada, justificar necesidad, minimizar los campos y obtener la autorización correspondiente antes de implementarlo.

## 4. Reglas de API y seguridad
- Endpoint separado de /api/resultados/guardar, con validación estricta de esquema, límites de longitud y formato.
- Rechazar campos inesperados y no aceptar resultados, respuestas de reactivos ni perfil académico en este endpoint.
- Normalizar correo en servidor; índice único o estrategia explícita de duplicados, sin revelar si una dirección ya existe.
- Rate limit, protección anti-spam, CORS restringido, HTTPS y secretos solo en servidor.
- No registrar correo, teléfono, nombre ni contenido del formulario en logs.
- No enviar leads a Groq ni a analítica.
- Restringir lectura y exportación a personal autorizado; registrar accesos administrativos.
- Definir plazo de conservación, eliminación y procedimiento de revocación antes de producción.

## 5. Separación de finalidades
La solicitud de orientación solo autoriza responder esa solicitud conforme al aviso aprobado. No equivale a consentimiento para campañas, newsletters, remarketing ni mensajes promocionales recurrentes. Cualquier finalidad secundaria debe ser opcional, separada y revisada jurídicamente.

## 6. Criterios de aceptación
- El diagnóstico puede completarse y consultarse sin nombre, correo, teléfono ni cuenta.
- Rechazar el seguimiento no altera ni elimina el resultado visible durante la sesión.
- No existe transmisión de datos personales antes de la habilitación formal.
- En la primera versión habilitada, el seguimiento se limita a personas adultas hasta que exista un mecanismo aprobado para menores.
- El backend almacena únicamente los campos mínimos y evidencia del consentimiento aplicable.
- El usuario puede solicitar atención sin que la interfaz afirme que sus datos fueron guardados si el servidor no confirmó la operación.

## 7. Bloqueos explícitos
Este documento no autoriza quitar el HTTP 503 de ReStart, guardar resultados o leads en MongoDB, activar campos personales en el frontend, publicar un aviso no revisado, captar o contactar menores, ni activar marketing o automatizaciones de seguimiento.