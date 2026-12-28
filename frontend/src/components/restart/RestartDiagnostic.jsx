import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FaArrowLeft, FaArrowRight, FaGraduationCap } from 'react-icons/fa';
import api from '../../services/api';
import './RestartDiagnostic.css';

const banco = {
  secundaria: [
    ["Lenguajes","Lee este aviso: “La biblioteca cerrará a las 16:00 por mantenimiento”. ¿Qué debe hacer quien quiera devolver un libro hoy?",["Acudir antes de las 16:00","Ir después de las 16:00","Esperar al día siguiente sin revisar","Llamar la próxima semana"],0],
    ["Lenguajes","¿Cuál oración comunica una causa?",["Llegué temprano y abrí la puerta","Estudié porque mañana tengo examen","Primero lee; después responde","El libro está sobre la mesa"],1],
    ["Lenguajes","En un texto, la idea principal es:",["Un dato curioso","La última palabra","El mensaje central que organiza la información","Un ejemplo secundario"],2],
    ["Lenguajes","¿Qué fuente conviene consultar para conocer un trámite oficial?",["Una publicación anónima","Un rumor","Un anuncio sin fecha","El sitio de la institución responsable"],3],
    ["Pensamiento matemático y científico","Una mochila cuesta $480 y tiene 25% de descuento. ¿Cuál es el precio final?",["$360","$400","$455","$120"],0],
    ["Pensamiento matemático y científico","Si 3 cuadernos cuestan $54, ¿cuánto cuestan 5 al mismo precio unitario?",["$72","$90","$80","$108"],1],
    ["Pensamiento matemático y científico","¿Qué fracción equivale a 0.5?",["1/4","2/3","1/2","3/4"],2],
    ["Pensamiento matemático y científico","Una planta recibe luz y agua, pero se marchita. ¿Qué sería lo más útil para investigar primero?",["Cambiar todas las condiciones a la vez","Concluir que todas las plantas son iguales","Dejar de registrar cambios","Observar y modificar una condición por vez"],3],
    ["Ética, naturaleza y sociedades","Dos fuentes presentan cifras distintas sobre el mismo tema. ¿Qué haces?",["Comparas fecha, método y fuente","Eliges la cifra más alta","Compartes ambas sin contexto","Ignoras las dos"],0],
    ["Ética, naturaleza y sociedades","Una comunidad tiene escasez de agua. ¿Qué acción considera mejor el bien común?",["Acaparar agua","Acordar medidas de uso responsable","Evitar informar","Desperdiciarla para otros usos"],1],
    ["Ética, naturaleza y sociedades","¿Cuál es un hecho verificable?",["La película es aburrida","La ciudad es la mejor","El parque abre a las 8:00 según su aviso","Todos piensan igual"],2],
    ["Ética, naturaleza y sociedades","Para reconocer un argumento débil, conviene identificar:",["Solo quién lo dijo","El número de signos","La extensión del texto","La evidencia que lo respalda"],3],
    ["Aprendizaje y resolución de problemas","Tienes varias tareas y poco tiempo. ¿Qué estrategia ayuda más?",["Priorizar por fecha e importancia","Empezar al azar","Evitar hacer una lista","Hacer solo la más sencilla"],0],
    ["Aprendizaje y resolución de problemas","No entiendes un procedimiento. ¿Qué haces primero?",["Memorizas sin comprender","Identificas el paso que no entiendes y buscas otro ejemplo","Abandonas el tema","Copias la respuesta"],1],
    ["Aprendizaje y resolución de problemas","¿Qué evidencia muestra que aprendiste un procedimiento?",["Lo reconoces al verlo","Recuerdas el color de la hoja","Puedes explicarlo y resolver un caso nuevo","Terminaste rápido"],2],
    ["Aprendizaje y resolución de problemas","Si una respuesta parece incorrecta, lo mejor es:",["Entregarla sin revisar","Cambiarla al azar","Copiar a otra persona","Comprobar operaciones y supuestos"],3],
  ],
  preparatoria: [
    ["Comunicación y cultura","Lee: “El acceso a internet amplía oportunidades, pero no garantiza por sí mismo el aprendizaje”. ¿Qué postura expresa?",["El acceso ayuda, pero requiere otros factores","La tecnología sustituye al estudio","Internet impide aprender","Todas las personas aprenden igual"],0],
    ["Comunicación y cultura","¿Qué elemento fortalece más un texto argumentativo?",["Una opinión repetida","Una afirmación respaldada por evidencia pertinente","Una frase emotiva sin relación","Un dato sin fuente"],1],
    ["Comunicación y cultura","Una fuente primaria se caracteriza por:",["Resumir opiniones ajenas","No tener autor","Presentar información de primera mano","Ser siempre una red social"],2],
    ["Comunicación y cultura","¿Qué mejora la claridad de un texto académico?",["Ideas sin conexión","Abreviaturas sin explicar","Conclusiones antes de presentar el tema","Párrafos con una idea central y conectores"],3],
    ["Ciencia, tecnología y pensamiento matemático","Un artículo baja de $800 a $680. ¿Qué porcentaje de descuento recibió?",["15%","10%","12%","20%"],0],
    ["Ciencia, tecnología y pensamiento matemático","Resuelve: 2(x + 3) = 18. ¿Cuánto vale x?",["3","6","9","12"],1],
    ["Ciencia, tecnología y pensamiento matemático","Una gráfica muestra que dos variables aumentan juntas. ¿Qué puedes concluir?",["Una causa a la otra con certeza","No hay relación posible","Existe asociación; se requiere más evidencia para afirmar causalidad","La gráfica demuestra una ley universal"],2],
    ["Ciencia, tecnología y pensamiento matemático","En un experimento, ¿por qué conviene mantener constantes las demás variables?",["Para evitar registrar resultados","Para obtener siempre el resultado esperado","Para reducir el número de participantes","Para identificar mejor el efecto de la variable que se modifica"],3],
    ["Filosofía, historia y sociedad","Para evaluar una explicación histórica, es importante:",["Contrastar fuentes y considerar su contexto","Usar una sola fuente sin contexto","Ignorar fechas","Confundir opinión con evidencia"],0],
    ["Filosofía, historia y sociedad","Un argumento ético sólido debe considerar:",["Solo el beneficio propio","Consecuencias, derechos y razones de las personas involucradas","Únicamente la popularidad","La primera impresión"],1],
    ["Filosofía, historia y sociedad","¿Qué distingue una correlación de una causalidad?",["Son exactamente lo mismo","La causalidad no puede estudiarse","La correlación indica asociación; la causalidad requiere evidencia adicional","La correlación siempre prueba una causa"],2],
    ["Filosofía, historia y sociedad","Ante una noticia dudosa, ¿qué práctica es más responsable?",["Compartirla de inmediato","Confiar en el titular","Reenviarla con una advertencia vaga","Verificar autoría, fecha, evidencia y otras fuentes confiables"],3],
    ["Autogestión y cultura digital","Debes entregar una actividad en línea. ¿Qué plan es más efectivo?",["Dividir el trabajo, fijar avances y revisar la entrega","Esperar al último momento","Abrir muchas pestañas sin objetivo","Depender de que alguien te recuerde"],0],
    ["Autogestión y cultura digital","¿Cuál es una práctica segura al usar una plataforma educativa?",["Reutilizar la contraseña en todos lados","Usar contraseña única y no compartir credenciales","Compartir códigos de acceso","Abrir cualquier enlace recibido"],1],
    ["Autogestión y cultura digital","Para investigar un tema, lo más adecuado es:",["Copiar el primer resultado","Usar solo publicaciones sin autor","Comparar fuentes, registrar referencias y sintetizar","Evitar revisar la fecha"],2],
    ["Autogestión y cultura digital","Si una plataforma falla antes de entregar, conviene:",["No hacer nada","Compartir la contraseña","Enviar datos personales a desconocidos","Guardar evidencia, revisar instrucciones y contactar soporte por canal oficial"],3],
  ]
};

const domains = (level) => [...new Set(banco[level].map(q => q[0]))];
const emptyProfile = { nombre:'', email:'', edad:'', nivel:'secundaria', ultimoGrado:'', ultimoGradoAcreditado:'', documentos:'', tiempoFuera:'', objetivo:'', disponibilidad:'', accesoDigital:'', autonomiaDigital:'', apoyos:'', secundariaConcluida:'', tutorNombre:'', tutorEmail:'', tutorAutoriza:false };

export default function RestartDiagnostic({ setUserData }) {
  const [profile,setProfile] = useState(emptyProfile);
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState({});
  const [saving,setSaving] = useState(false);
  const [result,setResult] = useState(null);
  const level = profile.nivel;
  const questions = useMemo(()=>banco[level],[level]);
  const stage = Number(profile.edad) >= 18 ? 'adultos' : 'adolescentes';
  const route = level === 'secundaria' ? 'secundaria-' + stage : 'preparatoria-' + stage;
  const change = (e) => { const {name,value,type,checked}=e.target; setProfile(p=>({...p,[name]:type==='checkbox'?checked:value})); };
  const start = () => {
    const age=Number(profile.edad);
    if(!profile.nombre.trim() || !profile.email.trim() || !Number.isInteger(age) || age<9 || age>99) return toast.error('Completa nombre, correo y edad válida.');
    if(level==='secundaria' && age<15) return toast.error('ReStart Secundaria está disponible desde los 15 años. Para menores, consulta regularización escolar.');
    if(level==='preparatoria' && profile.secundariaConcluida !== 'si') return toast.error('Para iniciar una ruta oficial de preparatoria necesitas haber concluido secundaria. Podemos orientarte primero sobre cómo concluirla.');
    if(age<18 && (!profile.tutorNombre.trim() || !profile.tutorEmail.trim() || !profile.tutorAutoriza)) return toast.error('Se requiere la información y autorización de madre, padre o tutor.');
    setStep(1);
  };
  const submit = async () => {
    // Las previews de Cloudflare comparten el API de Render; bloquear envíos para no contaminar MongoDB de producción.
    if (window.location.hostname.endsWith('.pages.dev')) {
      return toast.error('Vista de prueba: el envío está deshabilitado para proteger los datos de producción.');
    }
    if(Object.keys(answers).length !== questions.length) return toast.error('Responde todos los reactivos para completar esta aplicación.');
    setSaving(true);
    const domainsResult=domains(level).map(nombre=>{
      const indexes=questions.map((q,i)=>q[0]===nombre?i:-1).filter(i=>i>=0);
      const correct=indexes.filter(i=>answers[i]===questions[i][3]).length;
      return {nombre,aciertos:correct,reactivos:indexes.length,porcentaje:Math.round(correct/indexes.length*100)};
    });
    const data={
      nombre:profile.nombre.trim(),email:profile.email.trim(),edad:Number(profile.edad),
      ocupacion:'estudiante',tipoTest:'restart',
      tutorNombre:stage==='adolescentes'?profile.tutorNombre.trim():null,
      tutorEmail:stage==='adolescentes'?profile.tutorEmail.trim():null,
      tutorAutoriza:stage==='adolescentes'?profile.tutorAutoriza:false,
      restartContext:{ruta:route,secundariaConcluida:profile.secundariaConcluida,ultimoGrado:profile.ultimoGrado,ultimoGradoAcreditado:profile.ultimoGradoAcreditado,documentos:profile.documentos,tiempoFuera:profile.tiempoFuera,objetivo:profile.objetivo,disponibilidad:profile.disponibilidad,accesoDigital:profile.accesoDigital,autonomiaDigital:profile.autonomiaDigital,apoyos:profile.apoyos},
      resultados:{dominios:domainsResult,totalAciertos:domainsResult.reduce((s,d)=>s+d.aciertos,0),totalReactivos:questions.length,aplicacion:'diagnostico-formativo-inicial'},
      metadata:{version:'restart-diagnostico-1.0',respuestas:questions.map((q,i)=>({dominio:q[0],reactivo:i+1,respuesta:answers[i],correcta:answers[i]===q[3]}))}
    };
    try{
      const saved=await api.guardarResultado(data);
      if(!saved.success && !saved.warning) throw new Error('No se pudo guardar el diagnóstico.');
      setUserData?.({nombre:data.nombre,email:data.email});
      setResult({domains:domainsResult,id:saved.id});
      setStep(2);
      toast.success('Diagnóstico guardado.');
    }catch(e){toast.error('No fue posible guardar el diagnóstico. Intenta nuevamente.');}
    finally{setSaving(false);}
  };
  if(step===2 && result) return <motion.section className="restart-test-wrap" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
    <h1>Tu punto de partida ReStart</h1><p>Este resultado es una primera referencia formativa; no es una calificación oficial ni determina tu capacidad para estudiar o acreditar.</p>
    <div className="restart-score-grid">{result.domains.map(d=><article key={d.nombre}><h3>{d.nombre}</h3><strong>{d.aciertos}/{d.reactivos}</strong><div className="restart-bar"><span style={{width:d.porcentaje+'%'}}/></div><small>{d.porcentaje}% de aciertos en esta muestra</small></article>)}</div>
    <p>El siguiente paso es revisar estos resultados con un especialista, conocer tus antecedentes escolares y complementar las áreas que esta evaluación no cubre.</p>
    <button className="restart-primary" onClick={()=>{setStep(0);setResult(null);setAnswers({});setProfile(emptyProfile);}}>Finalizar</button>
  </motion.section>;
  return <motion.section className="restart-test-wrap" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
    <div className="restart-test-heading"><FaGraduationCap/><span>ASSESSMENT LAB · RESTART</span></div>
    <h1>Diagnóstico pedagógico inicial</h1>
    <p>Conoce tu punto de partida. No es un examen de admisión: nos ayuda a identificar fortalezas, temas por explorar y apoyos para construir tu ruta de aprendizaje.</p>
    {step===0 ? <div className="restart-form-grid">
      <label>Nombre completo *<input name="nombre" value={profile.nombre} onChange={change}/></label>
      <label>Correo electrónico *<input type="email" name="email" value={profile.email} onChange={change}/></label>
      <label>Edad *<input type="number" min="9" max="99" name="edad" value={profile.edad} onChange={change}/></label>
      <label>Ruta que deseas explorar *<select name="nivel" value={profile.nivel} onChange={change}><option value="secundaria">Secundaria</option><option value="preparatoria">Preparatoria</option></select></label>
      <label>Último grado cursado *<input name="ultimoGrado" value={profile.ultimoGrado} onChange={change} placeholder="Ej. 2.º de secundaria"/></label>
      <label>Último grado acreditado<input name="ultimoGradoAcreditado" value={profile.ultimoGradoAcreditado} onChange={change} placeholder="Ej. 1.º de secundaria; secundaria concluida"/></label>
      <label>¿Concluiste la secundaria? (requisito para preparatoria)<select name="secundariaConcluida" value={profile.secundariaConcluida} onChange={change}><option value="">Selecciona</option><option value="si">Sí</option><option value="no">No</option><option value="no_se">No estoy seguro(a)</option></select></label>
      <label>Documentos disponibles<select name="documentos" value={profile.documentos} onChange={change}><option value="">Selecciona</option><option>Certificado</option><option>Boletas o constancias</option><option>Equivalencia o revalidación</option><option>No cuento con documentos ahora</option><option>Otro / necesito orientación</option></select></label>
      <label>¿Cuánto tiempo llevas sin estudiar?<select name="tiempoFuera" value={profile.tiempoFuera} onChange={change}><option value="">Selecciona</option><option>Actualmente estudio</option><option>Menos de un año</option><option>Entre 1 y 3 años</option><option>Entre 3 y 5 años</option><option>Más de 5 años</option></select></label>
      <label>¿Cuál es tu objetivo?<select name="objetivo" value={profile.objetivo} onChange={change}><option value="">Selecciona</option><option>Retomar mis estudios</option><option>Concluir el nivel</option><option>Prepararme para evaluaciones</option><option>Reforzar conocimientos</option><option>Conocer opciones oficiales</option></select></label>
      <label>Disponibilidad semanal<select name="disponibilidad" value={profile.disponibilidad} onChange={change}><option value="">Selecciona</option><option>1 a 2 horas</option><option>3 a 5 horas</option><option>6 a 8 horas</option><option>Más de 8 horas</option><option>Necesito definirlo</option></select></label>
      <label>Acceso a dispositivo y conexión<select name="accesoDigital" value={profile.accesoDigital} onChange={change}><option value="">Selecciona</option><option>Computadora e internet estable</option><option>Celular e internet estable</option><option>Acceso intermitente</option><option>Necesito apoyo para acceder</option></select></label>
      <label>¿Qué tan cómodo te sientes usando plataformas digitales?<select name="autonomiaDigital" value={profile.autonomiaDigital} onChange={change}><option value="">Selecciona</option><option>Lo hago sin ayuda</option><option>Con poca ayuda</option><option>Necesito acompañamiento</option><option>Aún no tengo experiencia</option></select></label>
      <label className="restart-full">¿Qué te ha resultado difícil al estudiar o qué apoyo te ayudaría?<textarea name="apoyos" value={profile.apoyos} onChange={change} rows="3" maxLength="500"/></label>
      {Number(profile.edad)>0 && Number(profile.edad)<18 && <div className="restart-guardian restart-full"><strong>Autorización de madre, padre o tutor</strong><label>Nombre del responsable *<input name="tutorNombre" value={profile.tutorNombre} onChange={change}/></label><label>Correo del responsable *<input type="email" name="tutorEmail" value={profile.tutorEmail} onChange={change}/></label><label className="restart-check"><input type="checkbox" name="tutorAutoriza" checked={profile.tutorAutoriza} onChange={change}/> Confirmo que autorizo la participación y el tratamiento de los datos para esta evaluación.</label></div>}
      <button className="restart-primary restart-full" onClick={start}>Continuar al diagnóstico <FaArrowRight/></button>
      {level==='secundaria' && Number(profile.edad)>0 && Number(profile.edad)<15 && <p className="restart-warning restart-full">ReStart Secundaria inicia a los 15 años. Para menores de esa edad podemos orientar sobre regularización y acompañamiento escolar.</p>}
    </div> : <div className="restart-questions">
      <div className="restart-progress"><span>Reactivo {Object.keys(answers).length} de {questions.length}</span><div><i style={{width:(Object.keys(answers).length/questions.length*100)+'%'}}/></div></div>
      {questions.map((q,i)=><article className="restart-question" key={i}><small>{q[0]} · Reactivo {i+1}</small><h3>{q[1]}</h3>{q[2].map((option,j)=><label key={j} className={answers[i]===j?'selected':''}><input type="radio" name={'q'+i} checked={answers[i]===j} onChange={()=>setAnswers(a=>({...a,[i]:j}))}/><span>{option}</span></label>)}</article>)}
      <div className="restart-actions"><button className="restart-secondary" onClick={()=>setStep(0)}><FaArrowLeft/> Volver</button><button className="restart-primary" disabled={saving} onClick={submit}>{saving?'Guardando…':'Enviar diagnóstico'} <FaArrowRight/></button></div>
    </div>}
  </motion.section>;
}
