// Estructura: persona = { nombre, cedula, fechaNacimiento, email, ciudadResidencia, ciudadOrigen, canciones: [{artista, titulo}, ...] }
// Máximo 6 personas
const MAX_PERSONAS = 6;
const STORAGE_KEY = "emisora_personas";

let personas = [];

// ---------- Utilidades de almacenamiento ----------
function cargarDesdeStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    personas = raw ? JSON.parse(raw) : [];
  } catch (e) {
    personas = [];
  }
}

function guardarEnStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(personas));
}

// ---------- Inicialización ----------
cargarDesdeStorage();

const panelAgregar = document.getElementById("panelAgregar");
const panelMostrar = document.getElementById("panelMostrar");
const btnAgregar = document.getElementById("btnAgregar");
const btnMostrar = document.getElementById("btnMostrar");

btnAgregar.addEventListener("click", () => {
  panelAgregar.classList.add("active");
  panelMostrar.classList.remove("active");
});

btnMostrar.addEventListener("click", () => {
  panelMostrar.classList.add("active");
  panelAgregar.classList.remove("active");
});

const form = document.getElementById("formPersona");
const statusAgregar = document.getElementById("statusAgregar");
const btnLimpiar = document.getElementById("btnLimpiar");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  statusAgregar.textContent = "";

  if (personas.length >= MAX_PERSONAS) {
    statusAgregar.innerHTML = `<span class="err">Capacidad máxima (${MAX_PERSONAS}) alcanzada. No puedes agregar más personas.</span>`;
    return;
  }

  const data = new FormData(form);
  const nombre = data.get("nombre")?.toString().trim();
  const cedula = data.get("cedula")?.toString().trim();
  const fechaNacimiento = data.get("fechaNacimiento")?.toString();
  const email = data.get("email")?.toString().trim();
  const ciudadResidencia = data.get("ciudadResidencia")?.toString().trim();
  const ciudadOrigen = data.get("ciudadOrigen")?.toString().trim();

  // Canciones (hasta 3, solo si ambos campos están llenos)
  const canciones = [];
  for (let i = 1; i <= 3; i++) {
    const artista = data.get(`artista${i}`)?.toString().trim() || "";
    const titulo = data.get(`titulo${i}`)?.toString().trim() || "";
    if (artista && titulo) {
      canciones.push({ artista, titulo });
    }
  }

  // Validaciones mínimas
  if (!nombre || !cedula || !fechaNacimiento || !email || !ciudadResidencia || !ciudadOrigen) {
    statusAgregar.innerHTML = `<span class="err">Por favor completa todos los campos obligatorios.</span>`;
    return;
  }

  // Validar cédula numérica
  if (isNaN(cedula) || cedula.length < 5) {
  statusAgregar.innerHTML = `<span class="err">La cédula debe ser numérica y tener mínimo 5 dígitos.</span>`;
  return;
}

  // Validar duplicado por cédula
  const dup = personas.some(p => p.cedula === cedula);
  if (dup) {
    statusAgregar.innerHTML = `<span class="err">Ya existe una persona con esa cédula.</span>`;
    return;
  }

  const persona = {
    nombre,
    cedula,
    fechaNacimiento,
    email,
    ciudadResidencia,
    ciudadOrigen,
    canciones
  };

  personas.push(persona);
  guardarEnStorage();

  statusAgregar.innerHTML = `<span class="ok">Persona guardada. Total registradas: ${personas.length}/${MAX_PERSONAS}.</span>`;
  form.reset();
});

btnLimpiar.addEventListener("click", () => {
  form.reset();
  statusAgregar.textContent = "";
});

// ---------- Mostrar por posición ----------
const inputPos = document.getElementById("posicion");
const btnBuscar = document.getElementById("btnBuscar");
const statusMostrar = document.getElementById("statusMostrar");
const resultado = document.getElementById("resultado");

btnBuscar.addEventListener("click", () => {
  statusMostrar.textContent = "";
  resultado.innerHTML = "";

  const pos = parseInt(inputPos.value, 10);
  if (Number.isNaN(pos) || pos < 1 || pos > MAX_PERSONAS) {
    statusMostrar.innerHTML = `<span class="err">Ingresa una posición válida entre 1 y ${MAX_PERSONAS}.</span>`;
    return;
  }

  // El vector es 0-indexado internamente
  const idx = pos - 1;
  const persona = personas[idx];

  if (!persona) {
    statusMostrar.innerHTML = `<span class="err">No hay persona registrada en la posición ${pos}.</span>`;
    return;
  }

  // Render de tarjeta con la info
  const cancionesHTML = (persona.canciones && persona.canciones.length)
    ? `<ol>${persona.canciones.map(c => `<li><strong>${c.titulo}</strong> — ${c.artista}</li>`).join("")}</ol>`
    : `<em>Sin canciones registradas</em>`;

  resultado.innerHTML = `
    <div class="card">
      <h3 style="margin:0 0 6px">${persona.nombre}</h3>
      <div class="small">Posición en vector: ${pos}</div>
      <p><strong>Cédula:</strong> ${persona.cedula}</p>
      <p><strong>Fecha de nacimiento:</strong> ${persona.fechaNacimiento}</p>
      <p><strong>Correo:</strong> ${persona.email}</p>
      <p><strong>Ciudad de residencia:</strong> ${persona.ciudadResidencia}</p>
      <p><strong>Ciudad de origen:</strong> ${persona.ciudadOrigen}</p>
      <p><strong>Canciones favoritas:</strong></p>
      ${cancionesHTML}
    </div>
  `;
});
