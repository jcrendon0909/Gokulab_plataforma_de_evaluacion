# ReStart — borrador interno de aviso de privacidad integral

> **ESTADO: BORRADOR NO PUBLICABLE.** Requiere confirmación del responsable, configuración real de proveedores y regiones, definición de conservación y revisión jurídica mexicana. No activar las banderas de captura con este documento.

**Versión de trabajo:** 0.4 · **Fecha:** 28 de diciembre de 2026

## 1. Responsable y domicilio

Para este borrador se utiliza la información institucional proporcionada por GōkuLab:

- **Responsable indicado:** Claudia Sierra Magaña, persona física.
- **Nombre comercial:** GōkuLab.
- **Correo de privacidad y contacto:** contacto@gokulab.mx.
- **Domicilio confirmado para notificaciones de privacidad y solicitudes ARCO:** Av. Adolfo López Mateos 201-418, MZ 001, Santa Cruz Acatlán, C.P. 53150, Naucalpan de Juárez, Estado de México.

La persona responsable confirmó expresamente que este domicilio también es el domicilio legal de Claudia Sierra Magaña para recibir notificaciones de privacidad y solicitudes ARCO. La revisión jurídica final deberá validar la forma completa de identificación del responsable en el aviso.

## 2. Datos personales tratados en la solicitud voluntaria ReStart

Cuando una persona adulta solicita orientación después de completar el diagnóstico, el formulario puede tratar exclusivamente:

- Nombre.
- Correo electrónico.
- Número telefónico/WhatsApp, únicamente si la persona lo proporciona.
- Canal preferido de contacto.
- Evidencia de la solicitud: finalidad solicitada, versión y URL del aviso, fecha/hora de aceptación y fecha/hora de la solicitud.
- Estado interno de atención (nuevo, contactado o cerrado) y número de solicitudes asociadas al mismo correo.

El correo se normaliza para localizar y consolidar solicitudes repetidas. No se solicitan documentos escolares, domicilio, fecha de nacimiento, respuestas, puntajes ni perfil académico en este formulario. El número telefónico es opcional salvo que la persona elija WhatsApp como canal preferido.

**Datos sensibles:** el formulario de seguimiento descrito no solicita datos personales sensibles. Si una persona los incluye espontáneamente en un campo abierto, el formulario no tiene campo de texto libre y no debe pedírselos.

## 3. Finalidad primaria

Responder la solicitud voluntaria de orientación sobre ReStart, identificar el registro de contacto, elegir el canal indicado por la persona y documentar la atención de la solicitud.

El envío no autoriza campañas, newsletters, remarketing, publicidad, prospección distinta ni mensajes promocionales recurrentes. No se contempla una finalidad secundaria de marketing en esta versión.

## 4. Diagnóstico ReStart sin identificación

El diagnóstico pedagógico puede completarse sin nombre, correo, teléfono ni cuenta. Las respuestas y los porcentajes se calculan en memoria del navegador y no se transmiten ni almacenan en el servidor. El resultado permanece visible durante la sesión.

El formulario de seguimiento es independiente y opcional. No se relaciona automáticamente el correo del prospecto con las respuestas, puntuaciones o contexto académico del diagnóstico.

## 5. Personas menores de edad

El formulario de seguimiento en línea se limita a personas de 18 años o más. No se solicita contacto directo de adolescentes ni se registra información de tutores mediante este flujo.

El diagnóstico puede ser completado en modo local sin envío de datos personales. Cualquier futuro mecanismo de seguimiento para adolescentes requiere diseño independiente, determinación de representación legal, verificación apropiada, autorización y revisión jurídica antes de su habilitación.

## 6. Proveedores tecnológicos y flujo

El siguiente mapa describe la arquitectura técnica prevista; los contratos, cuentas, ubicaciones y subencargados reales deben verificarse antes de publicar:

| Proveedor | Función en el flujo | Datos/ubicación por confirmar |
|---|---|---|
| Cloudflare Pages / servicios de dominio | Entrega del frontend, DNS/CDN y servicios de seguridad. Puede procesar metadatos de tráfico como IP y registros técnicos. | Confirmar servicios habilitados, configuración de proxy/logs, contrato y términos/DPA vigentes. Cloudflare describe tratamiento de datos de usuarios finales y registros técnicos en su política. |
| Render | Hospedaje de la API. La política pública de Render indica que sus servicios se alojan y operan en EE. UU. | Confirmar cuenta, plan, DPA/condiciones aplicables, región, logs, backups y retención. |
| MongoDB Atlas | Base de datos independiente `restart_leads`. | Confirmar proveedor cloud y región exacta elegida en Atlas, backups, soporte, subprocesadores y DPA incorporado al contrato. |
| Groq | No participa en el formulario ni en el endpoint de seguimiento de prospectos. | No enviar nombre, correo ni teléfono de prospectos a Groq. Si en el futuro se procesa el diagnóstico con IA, documentar por separado datos, finalidades, región, retención y controles de Zero Data Retention. |

Los proveedores que actúen por cuenta del responsable deberán quedar correctamente identificados como encargados y sujetos a las obligaciones contractuales correspondientes. Cualquier transferencia a terceros distintos de encargados deberá analizarse y documentarse conforme a la Ley y al aviso aplicable.

## 7. Conservación y eliminación

**Política autorizada como criterio de implementación y revisión jurídica (28-12-2026):** conservar cada solicitud durante un máximo de 12 meses contados desde la última interacción significativa con la persona titular. Al vencer el plazo, suprimir el registro de la base operativa mediante expiración automática. Una nueva solicitud de la persona o el registro administrativo de un contacto efectivamente realizado reinicia el cómputo. Cambios internos de estado que no representen contacto real no reinician el plazo.

La implementación incorpora un campo de expiración calculado a 12 meses calendario y un índice TTL de MongoDB. La eliminación TTL es asíncrona: MongoDB ejecuta el proceso periódicamente, por lo que no debe prometerse supresión al segundo exacto del vencimiento. Se añadió una migración de simulación predeterminada para registros históricos; debe revisarse en staging y ejecutarse expresamente antes de que el TTL pueda aplicarse a los registros anteriores.

**Respaldos:** objetivo de purga de copias de respaldo en un máximo de 90 días desde su generación o rotación, sujeto a confirmar que los planes y controles reales de MongoDB Atlas, Render y cualquier exportación permiten cumplirlo. No se afirmará que los respaldos quedan eliminados hasta verificarlo con cada proveedor. Si un respaldo restaurado contiene registros vencidos, deberán volver a aplicarse las reglas de supresión antes de reanudar el servicio.

La captura permanecerá desactivada hasta implementar y probar la expiración operativa, verificar el comportamiento de respaldos y completar revisión jurídica.

## 8. Opciones para limitar uso o divulgación

La persona podrá solicitar que no se le contacte por WhatsApp y elegir correo como canal, o dejar de recibir seguimiento mediante una solicitud a contacto@gokulab.mx. La solicitud de orientación no se utilizará para campañas promocionales.

## 9. Derechos ARCO y revocación

La persona titular o su representante podrá solicitar acceso, rectificación, cancelación u oposición, así como revocar el consentimiento cuando corresponda, mediante contacto a contacto@gokulab.mx con asunto “Privacidad — ReStart”.

La solicitud deberá permitir identificar a la persona titular, acreditar identidad o representación cuando corresponda, describir el derecho ejercido y aportar información que facilite localizar el registro. El responsable deberá establecer un procedimiento interno para recibir, verificar, resolver y ejecutar solicitudes, incluidos los plazos legales vigentes.

Conforme a la LFPDPPP vigente consultada, el responsable comunica la determinación sobre una solicitud ARCO en un máximo de 20 días hábiles y, si procede, la hace efectiva dentro de los 15 días hábiles siguientes; los plazos pueden ampliarse una sola vez en los términos de la Ley. Validar el procedimiento y cualquier particularidad con asesoría jurídica antes de publicar.

## 10. Medidas de seguridad previstas

- HTTPS para el tránsito entre navegador, API y proveedores.
- Endpoint independiente, validación estricta de campos permitidos y límites de longitud.
- Rate limit para solicitudes públicas.
- Correo normalizado como clave única para consolidar solicitudes repetidas.
- Acceso administrativo con autenticación; consulta y cambio de estado restringidos.
- No registrar nombre, correo, teléfono ni cuerpo del formulario en logs de aplicación.
- No almacenar IP en la colección de prospectos.
- No incluir resultados académicos, edad ni respuestas del diagnóstico en el lead.
- Mantener las banderas de captura desactivadas hasta completar aprobación y pruebas.

Estas medidas son controles técnicos del diseño; el responsable debe verificar configuración real, gestión de credenciales, copias de respaldo, accesos, respuesta a incidentes y obligaciones de confidencialidad.

## 11. Cambios al aviso

El responsable comunicará cambios sustanciales mediante el sitio web de GōkuLab y actualizará la versión del aviso que se registra al recibir solicitudes.

## 12. Aviso simplificado propuesto para el formulario

“GōkuLab, por conducto de Claudia Sierra Magaña, con domicilio en Av. Adolfo López Mateos 201-418, MZ 001, Santa Cruz Acatlán, C.P. 53150, Naucalpan de Juárez, Estado de México, tratará tu nombre, correo y, si lo proporcionas, teléfono/WhatsApp para responder tu solicitud voluntaria de orientación ReStart. Este formulario es solo para personas adultas. No usamos esta solicitud para campañas publicitarias. Consulta el aviso integral en [URL PÚBLICA DEL AVISO]. Para privacidad y derechos ARCO escribe a contacto@gokulab.mx.”

Este texto simplificado no debe publicarse hasta completar la revisión jurídica, asignar la URL integral definitiva y verificar el mapa real de proveedores.

## 13. Lista de cierre previa a publicación

- [ ] Confirmar identidad y carácter jurídico del responsable.
- [x] Confirmar domicilio legal para notificaciones (confirmado expresamente por el responsable el 28-12-2026).
- [ ] Confirmar si el formulario será solo para adultos (la implementación actual así lo limita).
- [ ] Confirmar región/proveedor cloud de MongoDB Atlas.
- [ ] Confirmar plan, términos, DPA, región, backups y retención de Render.
- [ ] Confirmar servicios de Cloudflare activos, DPA y registros de tráfico tratados.
- [ ] Confirmar que el flujo de leads no se conecta con Groq ni herramientas de marketing.
- [x] Definir criterio de conservación: 12 meses desde la última interacción significativa; expiración automática TTL prevista y pendiente de pruebas.
- [ ] Verificar que los respaldos de Atlas, Render y exportaciones se purguen en un máximo objetivo de 90 días; documentar excepciones y capacidades reales.
- [ ] Definir responsable interno y procedimiento de atención ARCO/revocación.
- [ ] Revisar aviso integral y simplificado con asesoría jurídica mexicana.
- [ ] Publicar la versión aprobada y registrar su identificador.
- [ ] Configurar `RESTART_PRIVACY_NOTICE_VERSION` y `RESTART_PRIVACY_NOTICE_URL` en Render.
- [ ] Configurar `VITE_RESTART_PRIVACY_NOTICE_URL` y, solo tras pruebas, `VITE_RESTART_FOLLOWUP_ENABLED=true` en Cloudflare Pages.
- [ ] Activar `RESTART_LEADS_ENABLED=true` en Render únicamente después de validar staging y autorización formal.

## Fuentes normativas y de proveedor consultadas

- LFPDPPP, nueva ley publicada en DOF el 20-03-2025, texto consultado con última reforma DOF 14-11-2025: https://dgesui.ses.sep.gob.mx/sites/default/files/2026-01/LFPDPPP.pdf
- Render Privacy Policy: https://render.com/privacy
- MongoDB Privacy Hub / DPA: https://www.mongodb.com/legal/privacy y https://www.mongodb.com/legal/data-processing-agreement
- Cloudflare Privacy Policy / Customer DPA: https://www.cloudflare.com/privacypolicy/ y https://www.cloudflare.com/cloudflare-customer-dpa/
- Groq Trust Center FAQ / DPA: https://trust.groq.com/faq y https://console.groq.com/docs/legal/customer-data-processing-addendum

**Nota:** este documento es una base de trabajo operativa, no dictamen ni asesoría jurídica. No debe presentarse como aviso vigente mientras existan casillas sin confirmar.
