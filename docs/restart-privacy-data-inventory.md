# ReStart — inventario interno de datos y condiciones de habilitación

**Estado:** documento de trabajo interno. No es un aviso de privacidad ni sustituye revisión jurídica.  
**Fecha:** 27 de diciembre de 2026.

## 1. Estado operativo y salvaguardas

- El formulario ReStart del prototipo calcula los resultados en memoria del navegador.
- El prototipo no solicita nombre, correo ni datos de madre/padre/tutor.
- El prototipo no envía respuestas ni perfil al backend y no los almacena en localStorage.
- El controlador del API rechaza temporalmente `tipoTest: "restart"` con HTTP 503 antes de crear un registro.
- El API público de otros instrumentos no se modifica con este bloqueo.
- No integrar ni habilitar captación ReStart hasta aprobar el aviso, las finalidades, los proveedores, la retención y el consentimiento aplicable.

## 2. Datos previstos en el diseño anterior

El flujo anterior de ReStart contemplaba los siguientes datos. Se enumeran para el inventario y no significa que actualmente se estén recolectando por el prototipo:

| Grupo | Datos previstos |
|---|---|
| Identificación y contacto | Nombre, correo electrónico, edad |
| Responsable de menor | Nombre y correo de madre/padre/tutor; declaración de autorización y fecha |
| Trayectoria educativa | Último grado cursado/acreditado, documentos disponibles, tiempo sin estudiar, declaración de secundaria concluida |
| Contexto y necesidades | Objetivo, disponibilidad, acceso a dispositivo/conexión, autonomía digital, apoyos solicitados |
| Evaluación | Respuestas a reactivos, aciertos, resultados por dominio, versión del instrumento y metadatos |
| Administración | Identificador de registro, fecha de creación/actualización y, si se solicita análisis, texto generado |

## 3. Flujo técnico previsto y terceros que deben documentarse

- Navegador → API alojada en Render → base MongoDB: previsto para recepción y almacenamiento de registros.
- El servicio Groq se invoca desde el backend para generar análisis cuando un usuario administrativo solicita esa acción; el flujo ReStart actual no lo invoca automáticamente.
- Cloudflare Pages sirve el frontend y sus previews.
- Antes de publicar un aviso deben confirmarse las razones sociales/entidades contratantes, ubicación y jurisdicción del almacenamiento, subencargados, transferencias internacionales, medidas contractuales y enlaces a sus políticas vigentes.
- No asumir que mencionar un proveedor en el aviso resuelve por sí solo las obligaciones de encargado, transferencia o contrato.

## 4. Responsable y contacto: datos por confirmar

Datos proporcionados por GōkuLab para preparar el aviso:
- Responsable indicado: Claudia Sierra Magaña.
- Contacto de privacidad: contacto@gokulab.mx.
- Domicilio indicado para GōkuLab: Av. Adolfo López Mateos 201-418, MZ 001, Santa Cruz Acatlán, C.P. 53150, Naucalpan de Juárez, Estado de México.

**Confirmación pendiente:** validar la denominación jurídica exacta del responsable, si el domicilio anterior es también el domicilio legal para notificaciones, y el canal/procedimiento formal para solicitudes ARCO.

## 5. Decisiones pendientes antes de reactivar el registro

1. Definir finalidades primarias y secundarias; separar evaluación, orientación, contacto comercial y seguimiento.
2. Determinar qué campos son estrictamente necesarios y eliminar los demás.
3. Definir si el registro de adultos será distinto del de adolescentes.
4. Diseñar el mecanismo adecuado para consentimiento de madre/padre/tutor, incluyendo cómo se verificará la representación; una casilla autodeclarada no acredita identidad ni representación.
5. Definir base jurídica y reglas aplicables al tratamiento de datos de niñas, niños y adolescentes, y si la ruta debe excluir menores.
6. Definir plazos de conservación por categoría, procedimiento de eliminación y tratamiento de respaldos.
7. Documentar encargados, subencargados, transferencias y ubicaciones de tratamiento.
8. Publicar aviso integral y aviso simplificado antes de solicitar datos; enlazarlos en el punto de captura.
9. Definir canal y procedimiento para derechos ARCO, revocación y limitación del uso/divulgación.
10. Revisar seguridad, control de acceso, bitácoras, respuesta a incidentes y contratos con proveedores.
11. Obtener revisión jurídica mexicana del aviso y del flujo para menores antes de habilitarlo.

## 6. Criterio de salida

ReStart podrá volver a enviar datos al backend únicamente después de que las decisiones anteriores estén resueltas, el aviso haya sido aprobado y publicado, el flujo de consentimiento esté implementado y probado, y exista un entorno de pruebas separado de la base productiva.
