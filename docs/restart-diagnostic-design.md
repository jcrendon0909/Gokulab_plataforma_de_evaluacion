# ReStart — especificación pedagógica del diagnóstico inicial

**Versión:** 1.0 · **Estado:** prototipo funcional para revisión, no instrumento estandarizado.

## Propósito
Identificar un punto de partida de aprendizaje, reconocer fortalezas observables y orientar una conversación pedagógica. No es examen de admisión, prueba psicométrica, diagnóstico clínico ni instrumento para decidir por sí solo la elegibilidad o acreditación.

## Arquitectura de aplicación
- Cuatro rutas operativas: Secundaria adolescentes (15 años o más), Secundaria adultos, Preparatoria adolescentes y Preparatoria adultos.
- La edad clasifica el segmento de atención; no sustituye la revisión de antecedentes ni requisitos oficiales.
- Secundaria: la plataforma bloquea menores de 15 años y orienta a regularización/apoyo académico.
- Preparatoria: no se aplica filtro de edad; el diagnóstico solicita evidencia de secundaria concluida para que un especialista confirme la vía oficial correspondiente.
- En menores de 18 años se captura la declaración de autorización de madre/padre/tutor. No constituye verificación independiente de identidad.

## Diseño pedagógico
Se usa evaluación formativa, contextualizada y de baja consecuencia. Se combinan:
1. Contexto de trayectoria: último grado, documentos, interrupción, meta y disponibilidad.
2. Autopercepción de condiciones de aprendizaje: acceso digital, autonomía y apoyos.
3. Muestra de reactivos de respuesta seleccionada, con retroalimentación diferida y resultados por dominio.

### Secundaria
Reactivos exploratorios en Lenguajes; Saberes y pensamiento científico; Ética, naturaleza y sociedades; y aprendizaje/resolución de problemas. La estructura toma como referencia los campos formativos de la educación básica, sin afirmar equivalencia con el currículo oficial ni cobertura exhaustiva.

### Preparatoria
Reactivos exploratorios en Comunicación y cultura; Ciencia, tecnología y pensamiento matemático; Filosofía, historia y sociedad; y autogestión/cultura digital. Se toma como referencia la organización modular vigente de Prepa en Línea-SEP, sin replicar ni sustituir su evaluación oficial.

## Interpretación
- Puntaje = aciertos de una muestra breve por dominio.
- No se convierten porcentajes en grados escolares, niveles oficiales ni pronósticos de acreditación.
- Groq redacta una síntesis limitada a los datos observados, identifica límites de cobertura y propone preguntas para el especialista.
- El reporte debe distinguir evidencia, autopercepción e hipótesis por verificar.
- El resultado nunca declara “apto/no apto”, no etiqueta al participante y no promete plazos.

## Flujo humano requerido
1. Revisar antecedentes y documentos escolares.
2. Conversar sobre metas, disponibilidad, barreras y apoyos.
3. Ampliar evaluación en contenidos no cubiertos por los reactivos.
4. Contrastar hallazgos con el syllabus y la alternativa oficial vigente.
5. Elaborar propuesta individual; la acreditación corresponde a la institución autorizada.

## Validación antes de producción
- Revisión académica de cada reactivo, clave y nivel de dificultad por docente especialista.
- Aplicación piloto con personas de distintos perfiles; revisar comprensión, ambigüedad, sesgos y tiempos.
- Comprobar consistencia del guardado, consentimiento, reportes, administración y privacidad.
- No publicar resultados comparativos ni baremos hasta contar con evidencia suficiente.
