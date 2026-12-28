## 🚀 GŌKU LAB - Plataforma de Evaluación

Plataforma integral para evaluar inteligencias múltiples y actitud emprendedora.

## ✨ Características

- 🧠 Test de Inteligencias Múltiples (56 preguntas)
- 🚀 Test de Actitud Emprendedora (10 atributos)
- 📊 Resultados detallados y visuales
- 🔍 Búsqueda y consulta de resultados
- 📱 Diseño responsivo

## 🛠️ Tecnologías

### Frontend
- React 18 + Vite
- React Router v6
- Framer Motion
- Chart.js

### Backend
- Cloudflare Functions
- MongoDB Atlas

## 📦 Instalación

```bash
git clone https://github.com/jcrendon0909/Gokulab_plataforma_de_evaluacion.git
cd Gokulab_plataforma_de_evaluacion
cd frontend && npm install
cd ../backend && npm install Gokulab_plataforma_de_evaluacion
Plataforma donde se despegaron diferentes tipos de test de evaluación a nuestros estudiantes y emprendedores

## Seguridad de la API administrativa

Configura estas variables en el entorno del servicio backend (Render):

- `ADMIN_USERNAME`: usuario administrativo.
- `ADMIN_PASSWORD`: contraseña larga, única y rotada; nunca la guardes en el repositorio.

Las rutas de consulta/listado, edición/eliminación y generación de análisis requieren autenticación HTTP Basic. La captura pública de resultados permanece disponible para que las personas puedan completar sus evaluaciones.

Antes de desplegar esta versión, configura ambas variables en Render y rota cualquier contraseña que se haya utilizado anteriormente. Si faltan las variables, las rutas administrativas rechazarán el acceso.
