// preguntas.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAuZKYBiZ0-dSbIjbMSoCMpiVL9pECxJyc",
  authDomain: "sistema-de-votacion-67240.firebaseapp.com",
  projectId: "sistema-de-votacion-67240",
  storageBucket: "sistema-de-votacion-67240.firebasestorage.app",
  messagingSenderId: "1014563631574",
  appId: "1:1014563631574:web:79e13de4a5032b0555f477",
  measurementId: "G-WB9H19GXLN"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const formulario = document.getElementById('formPreguntas');
const resultadoDiv = document.getElementById('resultado-final');
const tituloExamenH1 = document.getElementById('titulo-examen');
const timerDiv = document.getElementById('timer');

const encuestaId = localStorage.getItem('votacionId');
const completadoKey = `examenCompletado_${encuestaId}`;
const timerKey = `timerFinExamen_${encuestaId}`;
let examenCompletado = localStorage.getItem(completadoKey);

let encuestaActual = null;
let timerInterval = null;

async function cargarExamen() {
  if (!encuestaId) {
    document.body.innerHTML = "<h1>No se especificó un examen.</h1>";
    return;
  }

  const docRef = doc(db, "encuestas", encuestaId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    document.body.innerHTML = "<h1>El examen no fue encontrado.</h1>";
    return;
  }

  encuestaActual = docSnap.data();
  tituloExamenH1.textContent = encuestaActual.titulo;

  if (encuestaActual.bloqueada) {
    document.body.innerHTML = `<h1>${encuestaActual.titulo}</h1><p>Este examen ha sido cerrado por el administrador.</p>`;
    return;
  }
  
  if (examenCompletado) {
      mostrarResultado(JSON.parse(examenCompletado));
      return;
  }
  
  if (!encuestaActual.elementos || encuestaActual.elementos.length === 0) {
    formulario.innerHTML = "<p>No hay preguntas disponibles para este examen.</p>";
    return;
  }

  encuestaActual.elementos.forEach((p, index) => {
    const div = document.createElement('div');
    div.className = 'pregunta';
    div.innerHTML = `
      <label for="pregunta_${index}">${index + 1}. ${p.pregunta}</label>
      <input type="text" id="pregunta_${index}" autocomplete="off" />
    `;
    formulario.appendChild(div);
  });

  const btnEnviar = document.createElement('button');
  btnEnviar.type = 'submit';
  btnEnviar.textContent = 'Finalizar Examen';
  formulario.appendChild(btnEnviar);

  if (encuestaActual.tiempoLimiteMinutos) {
      iniciarTimer(encuestaActual.tiempoLimiteMinutos);
  }
}

function iniciarTimer(minutos) {
    let horaDeFin = localStorage.getItem(timerKey);

    if (!horaDeFin) {
        horaDeFin = Date.now() + minutos * 60 * 1000;
        localStorage.setItem(timerKey, horaDeFin);
    }

    timerDiv.classList.remove('hidden');

    timerInterval = setInterval(() => {
        const tiempoRestante = Math.round((horaDeFin - Date.now()) / 1000);
        
        if (tiempoRestante <= 0) {
            finalizarExamen(null, true); // Llama a finalizar sin objeto de evento
            return;
        }

        const min = Math.floor(tiempoRestante / 60);
        const seg = tiempoRestante % 60;
        timerDiv.textContent = `Tiempo: ${min}:${seg < 10 ? '0' : ''}${seg}`;
    }, 1000);
}

function finalizarExamen(e, forzado = false) {
    if (e) {
        e.preventDefault();
    }

    if (timerInterval) {
        clearInterval(timerInterval);
    }
    localStorage.removeItem(timerKey);

    const btnEnviar = formulario.querySelector('button[type="submit"]');
    if(btnEnviar) btnEnviar.disabled = true;

    if (forzado) {
        timerDiv.textContent = "¡Tiempo agotado!";
    }

    let correctas = 0;
    let total = encuestaActual.elementos.length;
    
    encuestaActual.elementos.forEach((p, index) => {
        const input = document.getElementById(`pregunta_${index}`);
        input.disabled = true;
        const respuestaUsuario = input.value.trim().toLowerCase();
        const respuestaCorrecta = (p.respuesta || "").trim().toLowerCase();

        if (respuestaUsuario === respuestaCorrecta) {
            correctas++;
            input.classList.add('correct');
        } else {
            input.classList.add('incorrect');
            const spanRespuesta = document.createElement('span');
            spanRespuesta.textContent = `Respuesta correcta: ${p.respuesta}`;
            spanRespuesta.style.color = '#4caf50';
            spanRespuesta.style.display = 'block';
            spanRespuesta.style.marginTop = '4px';
            input.parentElement.appendChild(spanRespuesta);
        }
    });

    const resultado = {
        correctas: correctas,
        total: total,
        porcentaje: total > 0 ? ((correctas / total) * 100).toFixed(2) : 0
    };
    
    localStorage.setItem(completadoKey, JSON.stringify(resultado));
    mostrarResultado(resultado);
}

function mostrarResultado(resultado) {
    formulario.classList.add('hidden');
    timerDiv.classList.add('hidden');
    resultadoDiv.classList.remove('hidden');
    resultadoDiv.innerHTML = `
      <h2>Resultados Finales</h2>
      <p>Aciertos: <strong>${resultado.correctas} de ${resultado.total}</strong></p>
      <p>Calificación: <strong>${resultado.porcentaje}%</strong></p>
      <canvas id="graficaResultado" width="200" height="200"></canvas>
    `;

    const ctx = document.getElementById('graficaResultado').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Aciertos', 'Errores'],
            datasets: [{
                data: [resultado.correctas, resultado.total - resultado.correctas],
                backgroundColor: ['#4caf50', '#f44336']
            }]
        },
        options: { responsive: true }
    });
}

formulario.addEventListener('submit', (event) => finalizarExamen(event, false));

// Carga inicial
cargarExamen();