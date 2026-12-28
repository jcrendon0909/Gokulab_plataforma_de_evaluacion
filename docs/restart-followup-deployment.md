# ReStart — despliegue y activación controlada del seguimiento

## Estado predeterminado

El endpoint de seguimiento y el formulario existen en código, pero permanecen deshabilitados por defecto. No configurar las banderas como `true` en Cloudflare Pages ni en Render durante esta fase.

## Variables de entorno

### Render / backend
- `RESTART_LEADS_ENABLED=false`
- `RESTART_PRIVACY_NOTICE_VERSION=` (vacía hasta aprobar y publicar el aviso)
- `RESTART_PRIVACY_NOTICE_URL=` (URL HTTPS pública del aviso aprobado)

El controlador responde HTTP 503 mientras la bandera no sea exactamente `true`, falte la versión o la URL no sea HTTPS. La consulta administrativa de solicitudes usa la autenticación básica ya configurada para administración.

### Cloudflare Pages / frontend
- `VITE_RESTART_FOLLOWUP_ENABLED=false`
- `VITE_RESTART_PRIVACY_NOTICE_URL=`

El formulario solo aparece para participantes adultos cuando la bandera del frontend está activada y el backend tiene su propia configuración válida. La doble condición evita que un cambio aislado en el frontend habilite almacenamiento.

## Pruebas

Desde `backend-api/`: `npm test` ejecuta las pruebas unitarias de validación del payload. Antes de habilitar, ejecutar además pruebas de integración en un entorno aislado con MongoDB no productivo: bandera apagada (503), payload válido (202), consentimiento ausente (400), campos extra/resultados académicos (400), canal WhatsApp sin teléfono (400), rate limit y lectura administrativa autenticada.

## Retención y migración

- Cada nueva solicitud establece `lastInteractionAt` y `expiresAt` a 12 meses calendario.
- El panel pide confirmar que hubo contacto efectivo antes de marcar una solicitud como `Contactado`; solo entonces reinicia el plazo. Cambiar a `Nuevo` o `Cerrado` no lo reinicia.
- El índice TTL de MongoDB elimina documentos de forma asíncrona, no en el instante exacto del vencimiento.
- Para registros anteriores, ejecutar primero `node scripts/migrateRestartLeadRetention.js` desde `backend-api/` (simulación sin cambios). Revisar el conteo y los registros sin fecha base; solo después, con respaldo verificado y aprobación operativa, ejecutar `node scripts/migrateRestartLeadRetention.js --apply`.
- La migración usa `lastRequestedAt` (o `createdAt` como respaldo) como última interacción conocida; no supone que `updatedAt` ni el estado prueben contacto real.
- Antes de ejecutar `--apply`, verificar `MONGODB_URI` apunta al entorno correcto. No ejecutar primero en producción; validar en staging con datos ficticios.

## Operación y límites

- La colección `restart_leads` es independiente de `Resultado`.
- El correo normalizado es clave única para consolidar solicitudes repetidas; `requestCount` y `lastRequestedAt` conservan el seguimiento de recurrencia.
- No se almacenan respuestas, puntuaciones, edad ni contexto académico en el lead.
- No se guarda IP ni se registran datos de contacto en logs de aplicación.
- El panel administrativo muestra nombre, correo, teléfono opcional, fecha, versión de aviso, número de solicitudes y estado; permite marcar Nuevo, Contactado o Cerrado. Las consultas y cambios de estado requieren autenticación administrativa.
- No existe envío automático de correo o WhatsApp: el endpoint registra una solicitud para atención humana.
- El TTL automático está definido en el esquema, pero no debe considerarse operativo hasta crear/verificar el índice y completar la migración histórica en el entorno correspondiente.
- La ruta de menores no está implementada en el formulario de seguimiento; permanece excluida hasta aprobar un mecanismo específico de autorización y verificación del tutor.
- La aceptación del aviso en el formulario registra versión, URL, finalidad y hora del servidor. El texto y alcance del aviso deben corresponder realmente al tratamiento implementado.

## Activación posterior

Solo después de revisión jurídica y aprobación documentada del aviso, finalidades, responsables/proveedores, transferencias, retención, ARCO y procedimiento para menores (si se pretende habilitarlo): publicar el aviso, definir su versión, configurar primero Render y luego Cloudflare Pages, probar con datos ficticios en staging y aprobar despliegue separado. No habilitar menores con estas banderas.
