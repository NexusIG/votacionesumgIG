// Firebase config e inicialización
const firebaseConfig = {
  apiKey: "AIzaSyAuZKYBiZ0-dSbIjbMSoCMpiVL9pECxJyc",
  authDomain: "sistema-de-votacion-67240.firebaseapp.com",
  projectId: "sistema-de-votacion-67240",
  storageBucket: "sistema-de-votacion-67240.firebasestorage.app",
  messagingSenderId: "1014563631574",
  appId: "1:1014563631574:web:79e13de4a5032b0555f477",
  measurementId: "G-WB9H19GXLN"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Variables globales
let tipoSeleccionado = "";
let encuestaActual = null;

// Elementos DOM
const tituloPrincipal = document.getElementById("titulo-principal");
const seleccionarTipo = document.getElementById("seleccionar-tipo");
const crearEncuestaSection = document.getElementById("crear-encuesta");
const agregarElementosSection = document.getElementById("agregar-elementos");
const historialSection = document.getElementById("historial-encuestas");

const tituloAgregar = document.getElementById("titulo-agregar");

const formCrearEncuesta = document.getElementById("form-crear-encuesta");
const tituloEncuestaInput = document.getElementById("titulo-encuesta");

const formAgregarUMG = document.getElementById("form-agregar-umg");
const formAgregarPreguntas = document.getElementById("form-agregar-preguntas");
const formAgregarMultiple = document.getElementById("form-agregar-multiple");

const nombreParticipanteInput = document.getElementById("nombre-participante");
const facultadParticipanteInput = document.getElementById("facultad-participante");
const fotoParticipanteInput = document.getElementById("foto-participante");

const textoPreguntaInput = document.getElementById("texto-pregunta");
const respuestaPreguntaInput = document.getElementById("respuesta-pregunta");

const textoPreguntaMultipleInput = document.getElementById("texto-pregunta-multiple");
const opcionesPreguntaMultipleInput = document.getElementById("opciones-pregunta-multiple");

const btnAgregarParticipante = document.getElementById("btn-agregar-participante");
const btnAgregarPregunta = document.getElementById("btn-agregar-pregunta");
const btnAgregarPreguntaMultiple = document.getElementById("btn-agregar-pregunta-multiple");

const btnGuardarEncuesta = document.getElementById("btn-guardar-encuesta");
const btnBorrarEncuesta = document.getElementById("btn-borrar-encuesta");

const ulElementos = document.getElementById("ul-elementos");
const listaEncuestas = document.getElementById("lista-encuestas");

const tiempoExamenInput = document.getElementById('tiempo-examen');
const tiempoContainer = document.getElementById('tiempo-opcional-container');

// Función para generar ID único
function generarId() {
  return 'encuesta_' + Date.now();
}

// Mostrar formulario correcto según tipo seleccionado
function mostrarFormularioAgregar() {
  formAgregarUMG.classList.add('hidden');
  formAgregarPreguntas.classList.add('hidden');
  formAgregarMultiple.classList.add('hidden');
  tiempoContainer.style.display = 'none';

  if (tipoSeleccionado === 'umg') {
    tituloAgregar.textContent = "Agregar participantes (nombre, facultad, foto opcional)";
    formAgregarUMG.classList.remove('hidden');
  } else if (tipoSeleccionado === 'preguntas') {
    tituloAgregar.textContent = "Agregar preguntas abiertas (sin opciones)";
    formAgregarPreguntas.classList.remove('hidden');
    tiempoContainer.style.display = 'block'; // mostrar input tiempo para preguntas
  } else if (tipoSeleccionado === 'multiple') {
    tituloAgregar.textContent = "Agregar preguntas de selección múltiple";
    formAgregarMultiple.classList.remove('hidden');
  }
}

// Cambiar UI al seleccionar tipo
document.querySelectorAll('.tipo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    tipoSeleccionado = btn.getAttribute('data-tipo');
    tituloPrincipal.textContent = "Creador de Encuestas";
    seleccionarTipo.classList.add('hidden');
    crearEncuestaSection.classList.remove('hidden');
    agregarElementosSection.classList.add('hidden');
    historialSection.classList.remove('hidden');

    mostrarFormularioAgregar();
  });
});

// Crear nueva encuesta
formCrearEncuesta.addEventListener('submit', e => {
  e.preventDefault();
  const titulo = tituloEncuestaInput.value.trim();
  if (!titulo) {
    alert('Escribe un título para la encuesta.');
    return;
  }
  encuestaActual = {
    id: generarId(),
    tipo: tipoSeleccionado,
    titulo,
    elementos: [],
    bloqueada: false,
  };

  if (tipoSeleccionado === 'preguntas') {
    const tiempoVal = parseInt(tiempoExamenInput.value);
    encuestaActual.tiempoLimiteMinutos = (!isNaN(tiempoVal) && tiempoVal > 0) ? tiempoVal : null;
  }

  agregarElementosSection.classList.remove('hidden');
  crearEncuestaSection.classList.add('hidden');

  tituloPrincipal.textContent = (tipoSeleccionado === 'umg') ? 'Elección Señorita UMG' :
    (tipoSeleccionado === 'preguntas') ? 'Examen de Preguntas' :
      'Preguntas de Selección Múltiple';

  cargarElementosUI();
  btnBorrarEncuesta.classList.remove('hidden');
});

// Cargar elementos agregados en UI
function cargarElementosUI() {
  ulElementos.innerHTML = '';
  encuestaActual.elementos.forEach((el, index) => {
    const li = document.createElement('li');
    let texto = '';
    if (encuestaActual.tipo === 'umg') {
      texto = `${el.nombre} (${el.facultad}) - Votos: ${el.votos || 0}`;
    } else if (encuestaActual.tipo === 'preguntas') {
      texto = `${el.pregunta} — Respuesta: ${el.respuesta || '(sin respuesta)'}`;
    } else if (encuestaActual.tipo === 'multiple') {
      texto = `${el.pregunta} - Opciones: ${el.opciones.join(', ')}`;
    }
    li.textContent = texto;

    const btnBorrar = document.createElement('button');
    btnBorrar.textContent = 'Eliminar';
    btnBorrar.classList.add('btn-borrar');
    btnBorrar.onclick = () => {
      encuestaActual.elementos.splice(index, 1);
      cargarElementosUI();
    };
    li.appendChild(btnBorrar);
    ulElementos.appendChild(li);
  });
}

// Agregar participante UMG
btnAgregarParticipante.addEventListener('click', () => {
  const nombre = nombreParticipanteInput.value.trim();
  const facultad = facultadParticipanteInput.value.trim();
  const foto = fotoParticipanteInput.value.trim();
  if (!nombre || !facultad) {
    alert('Nombre y facultad son obligatorios');
    return;
  }
  encuestaActual.elementos.push({ nombre, facultad, foto, votos: 0 });
  cargarElementosUI();
  nombreParticipanteInput.value = '';
  facultadParticipanteInput.value = '';
  fotoParticipanteInput.value = '';
});

// Agregar pregunta abierta con respuesta correcta
btnAgregarPregunta.addEventListener('click', () => {
  const pregunta = textoPreguntaInput.value.trim();
  const respuesta = respuestaPreguntaInput.value.trim();

  if (!pregunta || !respuesta) {
    alert('La pregunta y la respuesta correcta son obligatorias.');
    return;
  }

  encuestaActual.elementos.push({ pregunta, respuesta });
  cargarElementosUI();
  textoPreguntaInput.value = '';
  respuestaPreguntaInput.value = '';
});

// Agregar pregunta múltiple
btnAgregarPreguntaMultiple.addEventListener('click', () => {
  const pregunta = textoPreguntaMultipleInput.value.trim();
  const opcionesRaw = opcionesPreguntaMultipleInput.value.trim();
  if (!pregunta || !opcionesRaw) {
    alert('Pregunta y opciones son obligatorias.');
    return;
  }
  const opciones = opcionesRaw.split(',').map(o => o.trim()).filter(o => o.length > 0);
  if (opciones.length < 2) {
    alert('Debes agregar al menos dos opciones.');
    return;
  }
  encuestaActual.elementos.push({ pregunta, opciones });
  cargarElementosUI();
  textoPreguntaMultipleInput.value = '';
  opcionesPreguntaMultipleInput.value = '';
});

// Guardar encuesta en Firestore
async function guardarEncuestaFirestore(encuesta) {
  try {
    await db.collection('encuestas').doc(encuesta.id).set(encuesta);
    alert('Encuesta guardada correctamente en Firestore.');
  } catch (error) {
    console.error('Error guardando encuesta en Firestore:', error);
    alert('Error guardando encuesta. Revisa consola.');
  }
}

// Guardar encuesta actual
btnGuardarEncuesta.addEventListener('click', async () => {
  if (!encuestaActual || encuestaActual.elementos.length === 0) {
    alert('Agrega al menos un participante o pregunta antes de guardar.');
    return;
  }
  await guardarEncuestaFirestore(encuestaActual);

  // Reset UI
  encuestaActual = null;
  tituloEncuestaInput.value = '';
  ulElementos.innerHTML = '';
  agregarElementosSection.classList.add('hidden');
  crearEncuestaSection.classList.remove('hidden');
  btnBorrarEncuesta.classList.add('hidden');
  actualizarHistorialFirestore();
});

// Borrar encuesta actual en edición
btnBorrarEncuesta.addEventListener('click', async () => {
  if (!encuestaActual) return;
  if (confirm('¿Seguro que deseas borrar esta encuesta? Esta acción no se puede deshacer.')) {
    try {
      await db.collection('encuestas').doc(encuestaActual.id).delete();
      encuestaActual = null;
      ulElementos.innerHTML = '';
      agregarElementosSection.classList.add('hidden');
      crearEncuestaSection.classList.remove('hidden');
      btnBorrarEncuesta.classList.add('hidden');
      actualizarHistorialFirestore();
      alert('Encuesta borrada exitosamente.');
    } catch (error) {
      console.error('Error borrando encuesta:', error);
      alert('Error borrando encuesta. Revisa consola.');
    }
  }
});

// Actualizar historial de encuestas desde Firestore y mostrar en UI
async function actualizarHistorialFirestore() {
  try {
    const snapshot = await db.collection('encuestas').get();
    const encuestas = [];
    snapshot.forEach(doc => encuestas.push(doc.data()));

    listaEncuestas.innerHTML = '';
    encuestas.forEach(enc => {
      const li = document.createElement('li');
      li.style.position = 'relative';

      const textoEnc = `${enc.titulo} (${enc.tipo.toUpperCase()})${enc.bloqueada ? ' [BLOQUEADA]' : ''}`;
      li.textContent = textoEnc;

      // Botón ir a votación
      const btnLink = document.createElement('button');
      btnLink.textContent = 'Ir a votación';
      btnLink.style.marginLeft = '10px';
      btnLink.onclick = () => {
        if (enc.bloqueada) {
          alert('Esta encuesta está bloqueada y no se puede votar ahora.');
          return;
        }
        localStorage.setItem('votacionId', enc.id);
        if (enc.tipo === 'umg') window.open('votacion.html', '_blank');
        else if (enc.tipo === 'preguntas') window.open('preguntas.html', '_blank');
        else window.open('multiples.html', '_blank');
      };

      // Botón editar
      const btnEditar = document.createElement('button');
      btnEditar.textContent = 'Editar';
      btnEditar.style.marginLeft = '10px';
      btnEditar.onclick = () => {
        encuestaActual = enc;
        tipoSeleccionado = enc.tipo;
        tituloPrincipal.textContent = (tipoSeleccionado === 'umg') ? 'Elección Señorita UMG' :
          (tipoSeleccionado === 'preguntas') ? 'Examen de Preguntas' :
            'Preguntas de Selección Múltiple';

        seleccionarTipo.classList.add('hidden');
        crearEncuestaSection.classList.add('hidden');
        agregarElementosSection.classList.remove('hidden');
        historialSection.classList.add('hidden');

        tituloEncuestaInput.value = enc.titulo;
        mostrarFormularioAgregar();

        if (tipoSeleccionado === 'preguntas') {
          tiempoContainer.style.display = 'block';
          tiempoExamenInput.value = enc.tiempoLimiteMinutos || '';
        } else {
          tiempoContainer.style.display = 'none';
        }

        cargarElementosUI();
        btnBorrarEncuesta.classList.remove('hidden');
      };

      // Botón bloquear/desbloquear
      const btnBloquear = document.createElement('button');
      btnBloquear.textContent = enc.bloqueada ? 'Desbloquear' : 'Bloquear';
      btnBloquear.style.marginLeft = '10px';
      btnBloquear.style.backgroundColor = enc.bloqueada ? '#4caf50' : '#cc0000';
      btnBloquear.style.color = 'white';
      btnBloquear.onclick = async () => {
        try {
          await db.collection('encuestas').doc(enc.id).update({ bloqueada: !enc.bloqueada });
          actualizarHistorialFirestore();
        } catch (error) {
          console.error('Error bloqueando/desbloqueando encuesta:', error);
        }
      };

      // Botón resetear votos
      const btnResetear = document.createElement('button');
      btnResetear.textContent = 'Resetear votos';
      btnResetear.style.marginLeft = '10px';
      btnResetear.onclick = async () => {
        if (confirm('¿Seguro que quieres resetear los votos de esta encuesta?')) {
          try {
            // Obtener la encuesta desde Firestore
            const doc = await db.collection('encuestas').doc(enc.id).get();
            if (!doc.exists) {
              alert('Encuesta no encontrada en Firestore');
              return;
            }
            const encuestaData = doc.data();
            encuestaData.elementos.forEach(el => el.votos = 0);
            encuestaData.bloqueada = false;
            await db.collection('encuestas').doc(enc.id).set(encuestaData);

            // Limpiar voto local para permitir votar de nuevo
            localStorage.removeItem(`votoEmitido_${enc.id}`);
            localStorage.removeItem(`votoPara_${enc.id}`);

            alert('Votos reseteados y votación desbloqueada.');
            actualizarHistorialFirestore();
          } catch (error) {
            console.error('Error reseteando votos:', error);
          }
        }
      };

      // Tooltip resultados rápidos
      const tooltip = document.createElement('div');
      tooltip.style.position = 'absolute';
      tooltip.style.top = '110%';
      tooltip.style.left = '0';
      tooltip.style.background = 'rgba(0,0,0,0.8)';
      tooltip.style.color = '#ffbf00';
      tooltip.style.padding = '6px 12px';
      tooltip.style.borderRadius = '6px';
      tooltip.style.fontSize = '14px';
      tooltip.style.whiteSpace = 'pre-line';
      tooltip.style.visibility = 'hidden';
      tooltip.style.zIndex = '10';
      tooltip.style.width = '250px';

      if (enc.elementos && enc.elementos.length > 0) {
        let textoResultados = 'Resultados rápidos:\n';
        if (enc.tipo === 'umg') {
          enc.elementos.forEach(el => {
            textoResultados += `${el.nombre}: ${el.votos || 0} votos\n`;
          });
        } else if (enc.tipo === 'preguntas' || enc.tipo === 'multiple') {
          textoResultados += '(Datos disponibles)';
        }
        tooltip.textContent = textoResultados;
      } else {
        tooltip.textContent = 'No hay votos aún.';
      }

      li.appendChild(btnLink);
      li.appendChild(btnEditar);
      li.appendChild(btnBloquear);
      li.appendChild(btnResetear);
      li.appendChild(tooltip);

      li.addEventListener('mouseenter', () => {
        tooltip.style.visibility = 'visible';
      });
      li.addEventListener('mouseleave', () => {
        tooltip.style.visibility = 'hidden';
      });

      listaEncuestas.appendChild(li);
    });
  } catch (error) {
    console.error('Error actualizando historial desde Firestore:', error);
  }
}

// Al iniciar página cargar historial
window.onload = () => {
  actualizarHistorialFirestore();
};
