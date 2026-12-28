import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaRocket, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { atributosEmprendedores, interpretacionesEmprendedor, GOKULAB_WHATSAPP, opcionesOcupacion } from '../../utils/constants';
import api from '../../services/api';
import './Test2Container.css';

const Test2Container = ({ setUserData, userData }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [userInfo, setUserInfo] = useState({
    nombre: userData?.nombre || '',
    email: userData?.email || '',
    edad: '',
    ocupacion: '',
    giroEspecifico: '',
    tutorNombre: '',
    tutorEmail: '',
    tutorAutoriza: false
  });
  const [respuestas, setRespuestas] = useState({});
  const [resultados, setResultados] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleUserInfoChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserInfo({ ...userInfo, [name]: type === 'checkbox' ? checked : value });
  };

  const handleRespuesta = (id, valor) => {
    setRespuestas({ ...respuestas, [id]: parseInt(valor) });
  };

  const calcularResultados = () => {
    const total = Object.values(respuestas).reduce((sum, val) => sum + val, 0);
    let categoria = 'inicial';
    if (total >= 41) categoria = 'excelente';
    else if (total >= 31) categoria = 'bueno';
    else if (total >= 21) categoria = 'potencial';
    const interpretacion = interpretacionesEmprendedor[categoria];
    return {
      total,
      categoria,
      interpretacion,
      detalle: atributosEmprendedores.map(attr => ({ ...attr, puntaje: respuestas[attr.id] || 0 }))
    };
  };

  const handleEnviarResultados = async () => {
    if (!userInfo.nombre || !userInfo.email || !userInfo.edad || !userInfo.ocupacion) {
      toast.error('Por favor completa todos tus datos');
      return;
    }
    if (!Number.isInteger(Number(userInfo.edad)) || Number(userInfo.edad) < 9 || Number(userInfo.edad) > 99) {
      toast.error('La edad debe estar entre 9 y 99 años');
      return;
    }
    if (Number(userInfo.edad) < 18 && (!userInfo.tutorNombre.trim() || !userInfo.tutorEmail.trim() || !userInfo.tutorAutoriza)) {
      toast.error('Una madre, padre o tutor debe completar y autorizar el registro');
      return;
    }
    const respondidas = Object.keys(respuestas).length;
    if (respondidas < 5) {
      toast.error('Responde al menos 5 atributos para obtener un perfil orientativo');
      return;
    }

    setIsLoading(true);
    const resultadosCalculados = calcularResultados();

    try {
      const data = {
        nombre: userInfo.nombre.trim(),
        email: userInfo.email.trim(),
        edad: parseInt(userInfo.edad),
        ocupacion: userInfo.ocupacion,
        giroEspecifico: userInfo.giroEspecifico.trim() || null,
        tutorNombre: Number(userInfo.edad) < 18 ? userInfo.tutorNombre.trim() : null,
        tutorEmail: Number(userInfo.edad) < 18 ? userInfo.tutorEmail.trim() : null,
        tutorAutoriza: Number(userInfo.edad) < 18 ? userInfo.tutorAutoriza : false,
        tipoTest: 'emprendedor',
        resultados: {
          total: resultadosCalculados.total,
          categoria: resultadosCalculados.categoria,
          detalle: resultadosCalculados.detalle
        },
        metadata: {
          totalRespondidas: respondidas,
          totalPreguntas: 10,
          porcentaje: Math.round((respondidas / 10) * 100)
        }
      };
      const response = await api.guardarResultado(data);
      if (response.success || response.warning) {
        setUserData({ nombre: userInfo.nombre, email: userInfo.email });
        localStorage.setItem('gokulab_user', JSON.stringify({ nombre: userInfo.nombre, email: userInfo.email }));
        setResultados(resultadosCalculados);
        setStep(2);
        toast.success('¡Resultados guardados exitosamente!');
      }
    } catch (error) {
      toast.error('Error al guardar los resultados');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWhatsApp = () => {
    const mensaje = encodeURIComponent(
      `¡Hola GŌKU LAB! Acabo de completar el Test de Actitud Emprendedora.\n\n` +
      `Nombre: ${userInfo.nombre}\n` +
      `Email: ${userInfo.email}\n` +
      `Perfil: ${resultados.interpretacion.titulo}\n` +
      `Puntaje: ${resultados.total}/50\n\n` +
      `Me gustaría solicitar mis resultados e interpretación completa. ¡Gracias!`
    );
    window.open(`https://wa.me/${GOKULAB_WHATSAPP}?text=${mensaje}`, '_blank');
  };

  if (step === 0) {
    return (
      <div className="test2-container">
        <div className="container">
          <motion.div className="step-container" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="step-header">
              <div className="step-icon"><FaRocket /></div>
              <h2 className="step-title">🚀 Test de Actitud Emprendedora</h2>
            </div>
            <p className="step-description">
              Evalúa tu perfil emprendedor y descubre tu potencial para liderar proyectos y negocios.
            </p>
            <div className="info-box">
              <h4>📝 Instrucciones</h4>
              <ul>
                <li>✓ Evalúa cada atributo del 1 al 5</li>
                <li>✓ 1 = Muy bajo | 5 = Muy alto</li>
                <li>✓ Sé honesto(a) para obtener resultados precisos</li>
                <li>✓ Responde al menos 5 atributos para obtener un perfil orientativo</li>
              </ul>
            </div>
            <div className="form-section">
              <h4>📋 Datos Personales</h4>
              <div className="form-grid">
                <div className="input-group">
                  <label>Nombre Completo *</label>
                  <input type="text" name="nombre" value={userInfo.nombre} onChange={handleUserInfoChange} placeholder="Tu nombre completo" />
                </div>
                <div className="input-group">
                  <label>Email *</label>
                  <input type="email" name="email" value={userInfo.email} onChange={handleUserInfoChange} placeholder="tu@email.com" />
                </div>
                <div className="input-group">
                  <label>Edad *</label>
                  <input type="number" name="edad" value={userInfo.edad} onChange={handleUserInfoChange} placeholder="Tu edad" min="9" max="99" />
                </div>
                <div className="input-group">
                  <label>Ocupación *</label>
                  <select name="ocupacion" value={userInfo.ocupacion} onChange={handleUserInfoChange} required>
                    {opcionesOcupacion.map(op => (
                      <option key={op.value} value={op.value}>{op.label}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>¿En qué giro? (opcional)</label>
                  <input type="text" name="giroEspecifico" value={userInfo.giroEspecifico} onChange={handleUserInfoChange} placeholder="Ej: Estética de belleza, Ventas, Educación..." maxLength={60} />
                </div>
                {Number(userInfo.edad) >= 9 && Number(userInfo.edad) < 18 && (
                  <>
                    <div className="input-group">
                      <strong>Autorización de persona adulta responsable</strong>
                      <p>Este apartado debe ser completado por la madre, el padre o la persona tutora antes de iniciar la evaluación.</p>
                    </div>
                    <div className="input-group">
                      <label>Nombre de madre, padre o tutor *</label>
                      <input type="text" name="tutorNombre" value={userInfo.tutorNombre} onChange={handleUserInfoChange} placeholder="Nombre completo de la persona responsable" required />
                    </div>
                    <div className="input-group">
                      <label>Correo de madre, padre o tutor *</label>
                      <input type="email" name="tutorEmail" value={userInfo.tutorEmail} onChange={handleUserInfoChange} placeholder="correo del adulto responsable" required />
                    </div>
                    <div className="input-group">
                      <label>
                        <input type="checkbox" name="tutorAutoriza" checked={userInfo.tutorAutoriza} onChange={handleUserInfoChange} />
                        Confirmo, como madre, padre o tutor, que autorizo la participación y el tratamiento de los datos proporcionados para esta evaluación.
                      </label>
                    </div>
                  </>
                )}
              </div>
            </div>
            <button className="btn btn-secondary btn-block" onClick={() => setStep(1)} disabled={!userInfo.nombre || !userInfo.email || !userInfo.edad || Number(userInfo.edad) < 9 || Number(userInfo.edad) > 99 || !userInfo.ocupacion || (Number(userInfo.edad) < 18 && (!userInfo.tutorNombre.trim() || !userInfo.tutorEmail.trim() || !userInfo.tutorAutoriza))}>
              Comenzar Test <FaArrowRight />
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    const total = Object.keys(respuestas).length;
    const progreso = Math.round((total / 10) * 100);

    return (
      <div className="test2-container">
        <div className="container">
          <motion.div className="step-container" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="progress-header">
              <div className="progress-info">
                <span>📊 Progreso: {total}/10</span>
                <span className="progress-percentage">{progreso}%</span>
              </div>
              <div className="progress-bar">
                <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${progreso}%` }} transition={{ duration: 0.5 }} />
              </div>
            </div>
            <div className="atributos-grid">
              {atributosEmprendedores.map((attr) => (
                <motion.div key={attr.id} className="atributo-item" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: attr.id * 0.05 }}>
                  <div className="atributo-header">
                    <span className="atributo-icon">{attr.icono}</span>
                    <div>
                      <h4>{attr.nombre}</h4>
                      <p className="atributo-desc">{attr.descripcion}</p>
                    </div>
                  </div>
                  <div className="atributo-escala">
                    {[1, 2, 3, 4, 5].map(val => (
                      <label key={val} className="escala-option">
                        <input type="radio" name={`attr-${attr.id}`} value={val} checked={respuestas[attr.id] === val} onChange={() => handleRespuesta(attr.id, val)} />
                        <span>{val}</span>
                      </label>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="navigation-buttons">
              <button className="btn btn-outline" onClick={() => setStep(0)}>
                <FaArrowLeft /> Atrás
              </button>
              <button className="btn btn-secondary" onClick={handleEnviarResultados} disabled={total < 5 || isLoading}>
                {isLoading ? 'Guardando...' : <>Ver Resultados <FaArrowRight /></>}
              </button>
            </div>
            {total < 5 && (
              <p className="info-text" style={{ textAlign: 'center', color: '#e67e22', fontSize: '0.9rem', marginTop: '10px' }}>
                ⚠️ Responde al menos 5 atributos para obtener un perfil orientativo.
              </p>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="test2-container">
      <div className="container">
        <motion.div className="step-container results-container" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="results-header">
            <h2 className="results-title">🚀 ¡Perfil Emprendedor!</h2>
            <p className="results-subtitle">{userInfo.nombre}, aquí está tu perfil</p>
          </div>

          <div className="puntaje-total">
            <div className="puntaje-numero">{resultados.total}/50</div>
            <div className="puntaje-categoria">{resultados.interpretacion.titulo}</div>
          </div>

          <div className="interpretacion-box">
            <p className="interpretacion-desc">{resultados.interpretacion.descripcion}</p>
          </div>

          <div className="result-actions">
            <button className="btn btn-secondary" onClick={() => navigate('/')}>🏠 Inicio</button>
            <button className="btn btn-outline" onClick={handleWhatsApp}>
              📩 Solicita tus resultados e interpretación
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Test2Container;