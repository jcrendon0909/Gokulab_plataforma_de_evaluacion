import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaBrain, FaRocket, FaClock, FaChartBar, FaUsers, FaGraduationCap } from 'react-icons/fa';
import './TestCards.css';

const TestCards = () => {
  const navigate = useNavigate();

  const tests = [
    {
      id: 'inteligencias',
      title: 'Inteligencias Múltiples',
      icon: <FaBrain />,
      description: 'Explora tus preferencias e intereses en siete áreas inspiradas en la teoría de Howard Gardner. Obtén una lectura orientativa para reflexionar sobre tus fortalezas y áreas de desarrollo.',
      features: ['56 preguntas', '7 tipos de inteligencia', 'Resultados detallados'],
      color: 'primary',
      path: '/test/inteligencias', // ← NUEVO
      time: '10-15 min'
    },
    {
      id: 'emprendedor',
      title: 'Actitud Emprendedora',
      icon: <FaRocket />,
      description: 'Explora 10 atributos relacionados con la iniciativa y la gestión de proyectos. Identifica fortalezas y oportunidades de desarrollo en tu práctica emprendedora.',
      features: ['10 atributos', 'Evaluación 1-5', 'Recomendaciones personalizadas'],
      color: 'secondary',
      path: '/test/emprendedor',
      time: '5-8 min'
    },
    // ===== NUEVO TEST DE LIDERAZGO =====
    {
      id: 'restart',
      title: 'Diagnóstico pedagógico ReStart',
      icon: <FaGraduationCap />,
      description: 'Identifica tu punto de partida académico, fortalezas y temas por reforzar para construir una ruta personalizada de secundaria o preparatoria.',
      features: ['Trayectoria académica', 'Reactivos por nivel', 'Orientación formativa'],
      color: 'secondary',
      path: '/test/restart',
      time: '15-20 min'
    },
    {
      id: 'liderazgo',
      title: 'Liderazgo Integral',
      icon: <FaUsers />,
      description: 'Reflexiona sobre tu estilo de liderazgo en siete dimensiones: estratégica, transformacional, operativa, social, adaptativa, ética y desarrollo de personas.',
      features: ['42 preguntas', '7 dimensiones', 'Perfil detallado'],
      color: 'primary',
      path: '/test/liderazgo',
      time: '15-20 min'
    }
  ];

  return (
    <section className="test-cards-section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Elige tu <span className="text-gradient">Evaluación</span></h2>
          <p className="section-subtitle">Selecciona la herramienta que mejor se adapte a tus necesidades y comienza tu proceso de autoconocimiento. Los resultados son orientativos; no constituyen diagnósticos ni pruebas psicométricas validadas.</p>
        </motion.div>

        <div className="cards-grid">
          {tests.map((test, index) => (
            <motion.div
              key={test.id}
              className={`test-card ${test.color}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <div className="card-icon">{test.icon}</div>
              <h3 className="card-title">{test.title}</h3>
              <p className="card-description">{test.description}</p>

              <div className="card-features">
                {test.features.map((feature, i) => (
                  <span key={i} className="feature-tag">
                    <span className="feature-dot">•</span> {feature}
                  </span>
                ))}
              </div>

              <div className="card-footer">
                <div className="card-time">
                  <FaClock />
                  <span>{test.time}</span>
                </div>
                <button
                  className={`btn btn-${test.color}`}
                  onClick={() => navigate(test.path)}
                >
                  Comenzar Test <FaChartBar />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestCards; 
