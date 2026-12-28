const Resultado = require('../models/Resultado');

exports.guardarResultado = async (req, res) => {
  try {
    const { nombre, email, edad, ocupacion, giroEspecifico, funcionPrincipal, actividadesHabituales, interesExplorar, restartContext, metadata, tutorNombre, tutorEmail, tutorAutoriza, tipoTest, resultados, inteligenciaDominante } = req.body;

    // ReStart permanece cerrado en el API público hasta aprobar aviso, finalidades y consentimiento.
    if (tipoTest === 'restart') {
      return res.status(503).json({ error: 'El registro ReStart está temporalmente deshabilitado mientras se concluye la revisión de privacidad.' });
    }

    const nombreNormalizado = typeof nombre === 'string' ? nombre.trim() : '';
    const emailNormalizado = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!nombreNormalizado || nombreNormalizado.length > 120 || !resultados || typeof resultados !== 'object') {
      return res.status(400).json({ error: 'Nombre o resultados inválidos' });
    }
    if ((email != null && typeof email !== 'string') || emailNormalizado.length > 254 ||
        (emailNormalizado && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado))) {
      return res.status(400).json({ error: 'Correo electrónico inválido' });
    }

    const edadNumero = Number(edad);
    if (!Number.isInteger(edadNumero) || edadNumero < 9 || edadNumero > 99) {
      return res.status(400).json({ error: 'La edad debe estar entre 9 y 99 años' });
    }
    if (tipoTest === 'restart') {
      const rutasReStart = ['secundaria-adolescentes', 'secundaria-adultos', 'preparatoria-adolescentes', 'preparatoria-adultos'];
      const ruta = restartContext && restartContext.ruta;
      if (!rutasReStart.includes(ruta)) return res.status(400).json({ error: 'Selecciona una ruta ReStart válida' });
      if (ruta.startsWith('secundaria-') && edadNumero < 15) return res.status(400).json({ error: 'ReStart Secundaria está disponible desde los 15 años' });
      if (ruta.endsWith('-adolescentes') !== (edadNumero < 18)) return res.status(400).json({ error: 'La ruta seleccionada no corresponde al segmento de edad declarado' });
      if (ruta.startsWith('preparatoria-') && restartContext.secundariaConcluida !== 'si') return res.status(400).json({ error: 'Para la ruta de preparatoria se requiere declarar secundaria concluida' });
    }

    const tutorEmailNormalizado = typeof tutorEmail === 'string' ? tutorEmail.trim().toLowerCase() : '';
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tutorEmailNormalizado);
    if (edadNumero < 18 && (typeof tutorNombre !== 'string' || !tutorNombre.trim() || tutorNombre.trim().length > 120 || !correoValido || tutorEmailNormalizado.length > 254 || tutorAutoriza !== true)) {
      return res.status(400).json({ error: 'Para participantes menores de 18 años se requiere nombre, correo válido y autorización de madre, padre o tutor' });
    }

    const nuevoResultado = new Resultado({
      nombre: nombreNormalizado,
      email: emailNormalizado,
      edad: edadNumero,
      tutorNombre: edadNumero < 18 ? String(tutorNombre).trim() : null,
      tutorEmail: edadNumero < 18 ? tutorEmailNormalizado : null,
      tutorAutoriza: edadNumero < 18,
      tutorConsentimientoFecha: edadNumero < 18 ? new Date() : null,
      ocupacion: ocupacion || null,
      giroEspecifico: giroEspecifico || null,
      funcionPrincipal: funcionPrincipal || null,
      actividadesHabituales: actividadesHabituales || null,
      interesExplorar: interesExplorar || null,
      restartContext: tipoTest === 'restart' ? restartContext || null : null,
      metadata: metadata || null,
      tipoTest: tipoTest || 'inteligencias',
      resultados,
      inteligenciaDominante: inteligenciaDominante || null
    });

    const saved = await nuevoResultado.save();
    res.status(201).json({
      success: true,
      id: saved._id,
      message: 'Resultado guardado exitosamente'
    });
  } catch (error) {
    console.error('❌ Error guardando resultado:', error);
    res.status(500).json({ error: 'Error al guardar el resultado' });
  }
};

exports.consultarResultados = async (req, res) => {
  try {
    const { nombre, tipo } = req.query;
    if (!nombre) {
      return res.status(400).json({ error: 'Se requiere el parámetro nombre' });
    }

    const query = { nombre: { $regex: nombre, $options: 'i' } };
    if (tipo) query.tipoTest = tipo;

    const resultados = await Resultado.find(query).sort({ fecha: -1 }).limit(50);
    res.json(resultados);
  } catch (error) {
    console.error('❌ Error consultando resultados:', error);
    res.status(500).json({ error: 'Error al consultar los resultados' });
  }
};

exports.listarResultados = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const tipo = req.query.tipo || '';

    const query = tipo ? { tipoTest: tipo } : {};

    const [data, total] = await Promise.all([
      Resultado.find(query).sort({ fecha: -1 }).skip(skip).limit(limit),
      Resultado.countDocuments(query)
    ]);

    res.json({
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('❌ Error listando resultados:', error);
    res.status(500).json({ error: 'Error al listar los resultados' });
  }
};

exports.eliminarResultado = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await Resultado.findByIdAndDelete(id);

    if (!resultado) {
      return res.status(404).json({ error: 'Resultado no encontrado' });
    }

    res.json({
      success: true,
      message: 'Registro eliminado exitosamente'
    });
  } catch (error) {
    console.error('❌ Error eliminando resultado:', error);
    res.status(500).json({ error: 'Error al eliminar el registro' });
  }
};
exports.actualizarResultado = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, edad, ocupacion, giroEspecifico } = req.body;

    if (!nombre || !nombre.trim()) {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }

    const datosActualizados = {
      nombre: nombre.trim(),
      email: email ? email.trim().toLowerCase() : '',
      edad: edad ? parseInt(edad) : null,
      ocupacion: ocupacion || null,
      giroEspecifico: giroEspecifico ? giroEspecifico.trim() : null
    };

    const resultado = await Resultado.findByIdAndUpdate(
      id,
      { $set: datosActualizados },
      { new: true, runValidators: true }
    );

    if (!resultado) {
      return res.status(404).json({ error: 'Resultado no encontrado' });
    }

    res.json({
      success: true,
      message: 'Registro actualizado exitosamente',
      data: resultado
    });
  } catch (error) {
    console.error('❌ Error actualizando resultado:', error);
    res.status(500).json({ error: 'Error al actualizar el registro' });
  }
};