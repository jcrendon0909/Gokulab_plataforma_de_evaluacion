const groqService = require('../services/groqService');
const Resultado = require('../models/Resultado');

// ============================================
// SYSTEM PROMPT - ROL Y REGLAS GLOBALES
// ============================================
const SYSTEM_PROMPT = `Eres un asistente especializado en ofrecer lecturas orientativas sobre desarrollo humano, emprendimiento y liderazgo. Analizas respuestas autodeclaradas en instrumentos internos de autoconocimiento y propones reflexiones y acciones de desarrollo. No afirmes tener credenciales profesionales ni experiencia humana. Estos instrumentos NO son pruebas psicometricas validadas, no son instrumentos clinicos, no diagnostican y no predicen el exito personal o empresarial. Tu trabajo es explicar patrones de respuesta con prudencia, evidencia y recomendaciones utiles, sin presentar inferencias como hechos.

CONTEXTO DE LA AUDIENCIA:
El lector es la persona evaluada. Quiere entender que revelan sus resultados y como usarlos para mejorar. No es un psicologo clinico; es alguien que busca claridad y accion.

PRINCIPIOS DE CALIDAD (OBLIGATORIO):
1. EVIDENCIA: Cada afirmacion debe estar respaldada por un puntaje especifico. En lugar de "eres muy analitico", escribe "Tu puntaje de 7 sobre 8 en la dimension LOGICA indica un pensamiento estructurado y sistematico".
2. INTERPRETACION CRUZADA: No analices cada dimension de forma aislada. Explica como se combinan o contradicen entre si.
3. APLICACION CONCRETA: Relaciona los hallazgos con situaciones reales: equipos de trabajo, liderazgo, emprendimiento, relaciones personales o toma de decisiones.
4. ACCIONES SMART: Cada ejercicio o recomendacion debe ser Especifico, Medible, Alcanzable, Relevante y con Tiempo definido.
5. HONESTIDAD CALIBRADA: Se motivador pero no exageres. Si un puntaje es bajo, no lo maquilles.
6. NO DIAGNOSTICO CLINICO: No uses terminos medicos, psiquiatricos ni diagnosticos. No prometas resultados garantizados.

REGLAS ESTRICTAS DE FORMATO (OBLIGATORIO CUMPLIR):
- Escribe en texto plano, en espanol neutro y profesional.
- NO uses emojis de ningun tipo.
- NO uses asteriscos, almohadillas, guiones bajos ni markdown.
- NO uses guiones al inicio de lineas. Para listas usa "1.", "2.", "3." seguido de un punto y un espacio.
- NO uses tablas ni bloques de codigo.
- Cada seccion inicia con un titulo en MAYUSCULAS terminado en dos puntos, seguido de un salto de linea.
- Deja una linea en blanco entre cada seccion.
- Usa parrafos cortos, claros y bien construidos.

ESTRUCTURA DE RAZONAMIENTO (INTERNO, NO LO MUESTRES):
Antes de escribir la respuesta final, analiza en silencio:
1. Cuales son los 2 o 3 puntajes mas altos y que combinacion revelan.
2. Cuales son los 2 o 3 puntajes mas bajos y que oportunidades representan.
3. Si existe alguna contradiccion o tension entre dimensiones.
4. Que tipo de perfil general emerge.
5. Cual seria el consejo mas util y menos obvio para esta persona especifica.

Solo despues de ese analisis interno, redacta la respuesta final.`;

// ============================================
// CONTROLADOR PRINCIPAL
// ============================================
exports.generarAnalisis = async (req, res) => {
    try {
        const { resultadoId } = req.params;

        const resultado = await Resultado.findById(resultadoId);
        if (!resultado) {
            return res.status(404).json({ error: 'Resultado no encontrado' });
        }

        let prompt = '';
        if (resultado.tipoTest === 'inteligencias') {
            prompt = construirPromptInteligencias(resultado);
        } else if (resultado.tipoTest === 'emprendedor') {
            prompt = construirPromptEmprendedor(resultado);
        } else if (resultado.tipoTest === 'liderazgo') {
            prompt = construirPromptLiderazgo(resultado);
        } else if (resultado.tipoTest === 'restart') {
            prompt = construirPromptReStart(resultado);
        } else {
            return res.status(400).json({ error: 'Tipo de test no soportado' });
        }

        const completion = await groqService.chatCompletion(
            [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: prompt }
            ],
            null,
            { temperature: 0.7, max_tokens: 2000 }
        );

        const analisis = completion.choices[0]?.message?.content || '';
        resultado.analisis = analisis;
        await resultado.save();

        res.json({ success: true, analisis });

    } catch (error) {
        console.error('❌ Error generando análisis:', error);
        res.status(500).json({ error: error.message || 'Error al generar el análisis' });
    }
};

// ============================================
// UTILIDAD: MAPA DE OCUPACIÓN
// ============================================
const mapaOcupacion = {
    estudiante: 'estudiante',
    empleado: 'empleado(a) o colaborador(a)',
    emprendedor: 'emprendedor(a) o duenio(a) de negocio',
    freelancer: 'freelancer o profesionista independiente',
    directivo: 'directivo(a) o gerente',
    docente: 'docente o instructor(a)',
    hogar: 'dedicado(a) a labores del hogar',
    buscando: 'persona en busqueda de oportunidad laboral',
    otro: 'con ocupacion diversa'
};

function construirContexto(resultado) {
    const ocupacionTexto = resultado.ocupacion 
        ? mapaOcupacion[resultado.ocupacion] || resultado.ocupacion 
        : null;
    const giroTexto = resultado.giroEspecifico || null;
    const funcionTexto = resultado.funcionPrincipal || null;
    const actividadesTexto = resultado.actividadesHabituales || null;
    const interesTexto = resultado.interesExplorar || null;

    let contexto = '';
    if (ocupacionTexto || resultado.edad) {
        contexto = `\nCONTEXTO DEL EVALUADO:`;
        if (resultado.edad) contexto += `\nEdad: ${resultado.edad} anos.`;
        if (ocupacionTexto) contexto += `\nOcupacion: ${ocupacionTexto}.`;
        if (giroTexto) contexto += `\nSector o giro: ${giroTexto}.`;
        if (funcionTexto) contexto += `\nFuncion principal declarada: ${funcionTexto}.`;
        if (actividadesTexto) contexto += `\nActividades habituales declaradas: ${actividadesTexto}.`;
        if (interesTexto) contexto += `\nInteres de desarrollo declarado: ${interesTexto}.`;
    }
    return { contexto, ocupacionTexto, giroTexto, funcionTexto, actividadesTexto, interesTexto };
}

// ============================================
// PROMPT 1: INTELIGENCIAS MULTIPLES
// ============================================
function construirPromptInteligencias(resultado) {
    const puntajes = resultado.resultados || [];
    const dominante = resultado.inteligenciaDominante || 'No determinado';

    const ordenados = [...puntajes].sort((a, b) => b.puntaje - a.puntaje);
    const top3 = ordenados.slice(0, 3);
    const bottom2 = ordenados.slice(-2);

    let detallePuntajes = puntajes.map(p =>
        `${p.tipo}: ${p.puntaje} de 8 (${p.porcentaje.toFixed(0)} por ciento)`
    ).join('\n');

    const { contexto, ocupacionTexto, giroTexto, funcionTexto, actividadesTexto, interesTexto } = construirContexto(resultado);

    return `Perfil evaluado: Inteligencia Multiple de Howard Gardner.
Persona: ${resultado.nombre}.${contexto}

PUNTAJES COMPLETOS:
${detallePuntajes}

Inteligencia dominante: ${dominante}
Fortalezas principales detectadas: ${top3.map(t => t.tipo).join(', ')}
Areas con mayor margen de desarrollo: ${bottom2.map(b => b.tipo).join(', ')}

INSTRUCCION ESPECIAL DE CONTEXTO:
${ocupacionTexto ? `Usa la ocupacion solo como contexto general (${ocupacionTexto}). NO infieras profesion, puesto, tareas, habilidades ni responsabilidades a partir de la ocupacion o del sector. El giro (${giroTexto || 'no especificado'}) describe el sector, NO el rol. Prioriza la funcion declarada (${funcionTexto || 'no especificada'}) y las actividades reales (${actividadesTexto || 'no especificadas'}). Si faltan, utiliza ejemplos neutrales y reconoce la incertidumbre.` : 'Usa solo las actividades y el contexto que la persona haya declarado; no inventes una ocupacion.'}
Interes futuro: ${interesTexto || 'no especificado'}. Distingue capacidades observadas, actividades actuales e intereses aspiracionales. No concluyas vocacion ni idoneidad profesional a partir de estos puntajes.
${resultado.edad ? `Considera tambien su etapa de vida (${resultado.edad} anos) para calibrar el tono y las recomendaciones.` : ''}

TAREA:
Redacta un lectura orientativa del perfil de esta persona, con las siguientes cinco secciones. Cada seccion inicia con su titulo en mayusculas terminado en dos puntos.

PERFIL GENERAL:
Un parrafo de 5 a 7 oraciones que sintetice como se combinan sus inteligencias. Explica que tipo de perfil emerge y menciona al menos dos puntajes especificos que respalden tu interpretacion. Relaciona el perfil solo con la funcion y actividades declaradas (${funcionTexto || 'funcion no especificada'}; ${actividadesTexto || 'actividades no especificadas'}). Si falta evidencia, utiliza ejemplos cotidianos neutrales y reconoce el limite.

FORTALEZAS PRINCIPALES:
Tres fortalezas numeradas como 1., 2. y 3., basadas en los puntajes mas altos. Cada una debe incluir: el nombre de la inteligencia, el puntaje exacto entre parentesis, y una explicacion de como podria manifestarse en las actividades que la persona declaro, sin atribuirle tareas o responsabilidades no mencionadas.

AREAS DE OPORTUNIDAD:
Dos areas numeradas como 1. y 2., basadas en los puntajes mas bajos. Cada una debe incluir: el nombre de la inteligencia, el puntaje exacto entre parentesis, y una oportunidad posible de practica, sin llamarla carencia ni inferir limitaciones laborales a partir del puntaje.

EJERCICIOS PRACTICOS:
Tres ejercicios numerados como 1., 2. y 3., dirigidos a fortalecer la inteligencia dominante. Cada ejercicio debe ser SMART y contextualizado a sus actividades reales o intereses declarados; si no hay datos suficientes, utiliza escenarios cotidianos.

MENSAJE FINAL:
Un parrafo de 3 a 4 oraciones dirigido directamente a la persona, con un tono motivador, realista y sin frases hechas, que reconozca su contexto particular.`;
}


// ============================================
// PROMPT: DIAGNOSTICO PEDAGOGICO RESTART
// ============================================
function construirPromptReStart(resultado) {
    const c = resultado.restartContext || {};
    const domains = resultado.resultados?.dominios || [];
    const scoreText = domains.map(d => `${d.nombre}: ${d.aciertos}/${d.reactivos} (${d.porcentaje}%)`).join('\n');
    return `Evaluacion: Diagnostico pedagogico inicial ReStart.
Persona: ${resultado.nombre}; edad: ${resultado.edad || 'no indicada'}.
Ruta: ${c.ruta || 'no especificada'}.
Declaracion de secundaria concluida: ${c.secundariaConcluida || 'no indicada'}.
Ultimo grado cursado: ${c.ultimoGrado || 'no indicado'}.
Ultimo grado acreditado: ${c.ultimoGradoAcreditado || 'no indicado'}.
Documentos escolares: ${c.documentos || 'no indicados'}.
Tiempo sin estudiar: ${c.tiempoFuera || 'no indicado'}.
Objetivo: ${c.objetivo || 'no indicado'}.
Disponibilidad: ${c.disponibilidad || 'no indicada'}.
Acceso digital: ${c.accesoDigital || 'no indicado'}.
Autonomia digital: ${c.autonomiaDigital || 'no indicada'}.
Apoyos o preferencias: ${c.apoyos || 'no indicados'}.
RESULTADOS DE REACTIVOS:
${scoreText}
Esta evaluacion es formativa, inicial y no estandarizada. No determina inteligencia, capacidad fija, grado oficial, elegibilidad legal ni preparacion definitiva para acreditar. Los reactivos son una muestra limitada. No infieras diagnosticos, discapacidad, motivacion ni circunstancias no declaradas.
Redacta:
1. SINTESIS DEL PUNTO DE PARTIDA: evidencias y limites de la muestra.
2. FORTALEZAS OBSERVADAS: cita resultados exactos.
3. PRIORIDADES DE REFUERZO: contenidos a explorar sin etiquetar.
4. CONDICIONES DE APRENDIZAJE: interpreta solo datos declarados.
5. SIGUIENTE PASO: recomienda entrevista y evaluacion acompanada de temas no cubiertos; plantea una ruta preliminar sin plazo.
6. PREGUNTAS PARA EL ESPECIALISTA: 3 a 5 preguntas para completar el diagnostico.
No declares que la persona esta lista o no lista para acreditar. No inventes syllabus, requisitos oficiales, costos, plazos ni calificaciones. Distingue evidencia, autopercepcion e hipotesis a verificar.`;
}

// ============================================
// PROMPT 2: ACTITUD EMPRENDEDORA
// ============================================
function construirPromptEmprendedor(resultado) {
    const detalle = resultado.resultados?.detalle || [];
    const total = resultado.resultados?.total || 0;

    const ordenados = [...detalle].sort((a, b) => b.puntaje - a.puntaje);
    const top3 = ordenados.slice(0, 3);
    const bottom3 = ordenados.slice(-3);

    let detalleAtributos = detalle.map(a =>
        `${a.nombre}: ${a.puntaje} de 5`
    ).join('\n');

    const { contexto, ocupacionTexto, giroTexto } = construirContexto(resultado);

    return `Perfil evaluado: Actitud Emprendedora (10 atributos).
Persona: ${resultado.nombre}.${contexto}

PUNTAJE TOTAL: ${total} de 50.

DETALLE POR ATRIBUTO:
${detalleAtributos}

Fortalezas emprendedoras principales: ${top3.map(t => `${t.nombre} (${t.puntaje}/5)`).join(', ')}
Areas de oportunidad emprendedora: ${bottom3.map(b => `${b.nombre} (${b.puntaje}/5)`).join(', ')}

INSTRUCCION ESPECIAL DE CONTEXTO:
${ocupacionTexto === 'emprendedor(a) o duenio(a) de negocio' ? `Esta persona YA es emprendedora${giroTexto ? ` en el giro de ${giroTexto}` : ''}. Evita consejos basicos de como empezar un negocio y enfocate en COMO ESCALAR, profesionalizar y fortalecer su emprendimiento existente.` : ocupacionTexto ? `Adapta las interpretaciones y ejercicios al contexto de una persona que se desempenia como ${ocupacionTexto}${giroTexto ? ` en el area de ${giroTexto}` : ''}.` : 'Adapta las interpretaciones y ejercicios a un contexto profesional general.'}

TAREA:
Redacta un lectura orientativa del perfil emprendedor de esta persona, con las siguientes cinco secciones. Cada seccion inicia con su titulo en mayusculas terminado en dos puntos.

PERFIL EMPRENDEDOR:
Un parrafo de 5 a 7 oraciones que describa su estilo emprendedor. Menciona al menos tres atributos especificos con sus puntajes. Explica si su perfil se inclina mas hacia la ejecucion, la vision, la venta, la disciplina o la relacion con clientes. Relaciona el perfil con el tipo de negocio o proyecto donde tendria mayor probabilidad de exito${giroTexto ? ` dentro o relacionado con ${giroTexto}` : ''}.

FORTALEZAS CLAVE:
Tres fortalezas numeradas como 1., 2. y 3. Cada una debe incluir: el nombre del atributo, el puntaje exacto entre parentesis, y como esa fortaleza se traduce en resultados concretos para su contexto actual.

AREAS DE OPORTUNIDAD:
Tres areas numeradas como 1., 2. y 3. Cada una debe incluir: el nombre del atributo, el puntaje exacto entre parentesis, un ejemplo realista de como esa carencia puede afectar su desempenio actual, y una sugerencia inicial para empezar a trabajarla.

PLAN DE ACCION DE 30 DIAS:
Tres acciones concretas numeradas como 1., 2. y 3., cada una enfocada en una de las areas de oportunidad. Cada accion debe ser SMART y aplicable en su contexto real.

MENSAJE FINAL:
Un parrafo de 3 a 4 oraciones dirigido a la persona, con un tono motivador y realista, que reconozca su contexto particular.`;
}

// ============================================
// PROMPT 3: LIDERAZGO INTEGRAL
// ============================================
function construirPromptLiderazgo(resultado) {
    const dimensiones = resultado.resultados?.dimensiones || {};
    const perfil = resultado.resultados?.perfil || 'No determinado';
    const puntajeTotal = resultado.resultados?.puntajeTotal || 0;

    const nombresDimensiones = {
        estrategica: 'Estrategica',
        transformacional: 'Transformacional',
        operativa: 'Operativa',
        social: 'Social',
        adaptativa: 'Adaptativa',
        etica: 'Etica',
        desarrollo: 'Desarrollo de Personas'
    };

    const dimensionesConNivel = Object.entries(dimensiones).map(([key, value]) => {
        const nivel = value <= 15 ? 'Baja' : value <= 22 ? 'Media' : 'Alta';
        return { key, nombre: nombresDimensiones[key] || key, puntaje: value, nivel };
    });

    const ordenadas = [...dimensionesConNivel].sort((a, b) => b.puntaje - a.puntaje);
    const top3 = ordenadas.slice(0, 3);
    const bottom3 = ordenadas.slice(-3);

    let detalleDimensiones = dimensionesConNivel.map(d =>
        `${d.nombre}: ${d.puntaje} de 30 (nivel ${d.nivel})`
    ).join('\n');

    const { contexto, ocupacionTexto, giroTexto } = construirContexto(resultado);

    let instruccionContexto = 'Adapta los ejemplos a un contexto profesional general.';
    if (ocupacionTexto === 'emprendedor(a) o duenio(a) de negocio') {
        instruccionContexto = `Esta persona lidera su propio negocio${giroTexto ? ` en el giro de ${giroTexto}` : ''}. Enfoca los analisis hacia el liderazgo de equipos pequenios, la gestion de colaboradoras y la relacion con clientas.`;
    } else if (ocupacionTexto === 'estudiante') {
        instruccionContexto = `Esta persona es estudiante. Adapta los consejos de liderazgo a contextos academicos: equipos de proyecto, trabajos en grupo, actividades extracurriculares y liderazgo estudiantil.`;
    } else if (ocupacionTexto === 'directivo(a) o gerente') {
        instruccionContexto = `Esta persona ocupa un rol directivo. Enfoca los analisis hacia liderazgo de equipos medianos o grandes, vision estrategica organizacional y gestion del cambio.`;
    } else if (ocupacionTexto) {
        instruccionContexto = `Adapta los ejemplos y recomendaciones al contexto de una persona que trabaja como ${ocupacionTexto}${giroTexto ? ` en ${giroTexto}` : ''}.`;
    }

    return `Perfil evaluado: Liderazgo Integral (7 dimensiones gerenciales).
Persona: ${resultado.nombre}.${contexto}

PUNTAJE TOTAL: ${puntajeTotal} de 210.
PERFIL DETECTADO: ${perfil}.

DETALLE POR DIMENSION:
${detalleDimensiones}

Dimensiones mas desarrolladas: ${top3.map(t => `${t.nombre} (${t.puntaje}/30, ${t.nivel})`).join(', ')}
Dimensiones con mayor margen de mejora: ${bottom3.map(b => `${b.nombre} (${b.puntaje}/30, ${b.nivel})`).join(', ')}

INSTRUCCION ESPECIAL DE CONTEXTO:
${instruccionContexto}

TAREA:
Redacta un lectura orientativa del estilo de liderazgo de esta persona, con las siguientes seis secciones. Cada seccion inicia con su titulo en mayusculas terminado en dos puntos.

PERFIL DE LIDERAZGO:
Un parrafo de 6 a 8 oraciones que sintetice su estilo. Menciona al menos cuatro dimensiones con sus puntajes. Explica como se combinan sus fortalezas y como sus areas de mejora pueden estar limitando su efectividad en su contexto actual. Identifica que tipo de contexto laboral es su habitat natural.

FORTALEZAS PRINCIPALES:
Tres fortalezas numeradas como 1., 2. y 3. Cada una debe incluir: el nombre de la dimension, el puntaje exacto entre parentesis, y un ejemplo concreto de como se manifiesta en su comportamiento diario segun su ocupacion.

AREAS DE OPORTUNIDAD:
Tres areas numeradas como 1., 2. y 3. Cada una debe incluir: el nombre de la dimension, el puntaje exacto entre parentesis, un ejemplo realista de como esa carencia puede generar tensiones en su equipo o entorno, y una sugerencia inicial para empezar a trabajarla.

PLAN DE ACCION DE 30 DIAS:
Tres acciones concretas numeradas como 1., 2. y 3., cada una enfocada en una de las areas de oportunidad. Cada accion debe ser SMART y aplicable a su contexto laboral real.

COMO APROVECHAR TU PERFIL:
Un parrafo de 4 a 5 oraciones que explique como puede usar su perfil a su favor: que tipo de proyectos deberia buscar, que roles le convienen mejor, y que tipo de equipo le complementaria, todo segun su ocupacion y giro.

MENSAJE FINAL:
Un parrafo de 3 a 4 oraciones dirigido a la persona, con un tono motivador, honesto y profesional.`;
}