// votacion.js (Corregido para leer el ID desde el URL)

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
  runTransaction,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// No es necesario importar Chart.js aquí si ya está en el HTML

const firebaseConfig = {
  apiKey: "AIzaSyAuZKYBiZ0-dSbIjbMSoCMpiVL9pECxJyc",
  authDomain: "sistema-de-votacion-67240.firebaseapp.com",
  projectId: "sistema-de-votacion-67240",
  storageBucket: "sistema-de-votacion-67240.firebasestorage.app",
  messagingSenderId: "1014563631574",
  appId: "1:1014563631574:web:79e13de4a5032b0555f477",
  measurementId: "G-WB9H19GXLN",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

document.addEventListener("DOMContentLoaded", () => {
  const contenedor = document.getElementById("candidatas-votacion");
  const chartCanvas = document.getElementById("chartResultados");
  const tituloVotacionH1 = document.getElementById("titulo-votacion");
  let chart;

  // --- ARREGLO IMPORTANTE ---
  // Obtiene el votacionId desde el parámetro 'id' en el URL
  const urlParams = new URLSearchParams(window.location.search);
  const votacionId = urlParams.get('id');

  if (!votacionId) {
    document.body.innerHTML = `<h1>No se encontró ninguna encuesta para votar. Por favor, use un enlace válido.</h1>`;
    return;
  }

  const votadoKey = `votoEmitido_${votacionId}`;

  function yaVoto() {
    return localStorage.getItem(votadoKey) === "true";
  }

  function registrarVotoLocal() {
    localStorage.setItem(votadoKey, "true");
  }

  function mostrarElementos(encuesta) {
    contenedor.innerHTML = "";
    const yaVotoUsuario = yaVoto();

    encuesta.elementos.sort((a, b) =>
      (a.nombre || "").localeCompare(b.nombre || "")
    );

    encuesta.elementos.forEach((elemento) => {
      const card = document.createElement("div");
      card.classList.add("candidata-card");

      card.innerHTML = `
        <img src="${elemento.foto || "user.png"}" alt="Foto" class="foto-candidata" />
        <h3>${elemento.nombre}</h3>
        <p>${elemento.facultad || ""}</p>
        <p class="votos-conteo"><strong>Votos:</strong> ${elemento.votos || 0}</p>
        <button class="votar-btn" ${yaVotoUsuario ? "disabled" : ""}>${yaVotoUsuario ? "Ya Votaste" : "Votar"}</button>
      `;

      if (!yaVotoUsuario) {
        card.querySelector("button").addEventListener("click", () =>
          votar(elemento.nombre)
        );
      }

      contenedor.appendChild(card);
    });
  }

  function actualizarGrafica(encuesta) {
    if (chart) chart.destroy();

    const labels = encuesta.elementos.map((el) => el.nombre);
    const votos = encuesta.elementos.map((el) => el.votos || 0);

    chart = new Chart(chartCanvas, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Votos",
            data: votos,
            backgroundColor: "rgba(212, 0, 0, 0.7)",
            borderColor: "rgba(255, 60, 60, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true },
        },
        scales: {
          x: { 
              beginAtZero: true, 
              ticks: { precision: 0, color: 'white' },
              grid: { color: 'rgba(255,255,255,0.2)' }
            },
          y: {
              ticks: { color: 'white' },
              grid: { color: 'rgba(255,255,255,0.2)' }
          }
        },
      },
    });
  }

  async function votar(nombreCandidata) {
    if (yaVoto()) {
      alert("Ya has votado. Solo se permite un voto por dispositivo.");
      return;
    }

    const encuestaRef = doc(db, "encuestas", votacionId);

    try {
      await runTransaction(db, async (transaction) => {
        const encuestaDoc = await transaction.get(encuestaRef);
        if (!encuestaDoc.exists() || encuestaDoc.data().bloqueada) throw "La votación está cerrada.";

        const encuestaData = encuestaDoc.data();
        const elementos = encuestaData.elementos;
        const idx = elementos.findIndex((e) => e.nombre === nombreCandidata);
        if (idx < 0) throw "Candidata no encontrada";

        elementos[idx].votos = (elementos[idx].votos || 0) + 1;
        transaction.update(encuestaRef, { elementos });
      });

      registrarVotoLocal();
      alert(`¡Gracias por tu voto para ${nombreCandidata}!`);
    } catch (error) {
      console.error("Error al votar:", error);
      alert("Error al registrar el voto: " + error);
    }
  }

  async function resetearVotos() {
    if (!confirm("¿Seguro que quieres resetear los votos de esta encuesta?")) return;
    const encuestaRef = doc(db, "encuestas", votacionId);
    try {
      const encuestaDoc = await getDoc(encuestaRef);
      if (!encuestaDoc.exists()) throw "Encuesta no encontrada";
      
      const elementos = encuestaDoc.data().elementos.map((el) => ({
        ...el,
        votos: 0,
      }));

      await updateDoc(encuestaRef, { elementos });
      localStorage.removeItem(votadoKey);
      alert("Los votos han sido reiniciados.");
    } catch (error) {
      console.error("Error al resetear votos:", error);
      alert("Error al resetear votos.");
    }
  }

  const encuestaRef = doc(db, "encuestas", votacionId);
  onSnapshot(encuestaRef, (docSnap) => {
    if (!docSnap.exists()) {
      document.body.innerHTML = `<h1>Encuesta eliminada o no existe.</h1>`;
      return;
    }
    const encuestaData = docSnap.data();
    if(encuestaData.bloqueada) {
        document.body.innerHTML = `<h1>Esta votación ha sido cerrada.</h1>`;
        return;
    }
    tituloVotacionH1.textContent = encuestaData.titulo;
    mostrarElementos(encuestaData);
    actualizarGrafica(encuestaData);
  });

  const btnReset = document.getElementById("btnReset");
  if (btnReset) {
    btnReset.addEventListener("click", resetearVotos);
  }
});