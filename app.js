const initialDocs = [
  {
    $id: "reserva_001",
    alumno: "Belen",
    recurso: "Notebook 03",
    fecha: "2026-06-08",
    hora: "10:00",
    estado: "confirmado",
  },
  {
    $id: "reserva_002",
    alumno: "Mariela",
    recurso: "Proyector",
    fecha: "2026-06-08",
    hora: "11:00",
    estado: "pendiente",
  },
  {
    $id: "reserva_003",
    alumno: "Lucas",
    recurso: "Sala multimedia",
    fecha: "2026-06-09",
    hora: "09:30",
    estado: "confirmado",
  },
];

let docs = [...initialDocs];
let selectedId = docs[0].$id;

const form = document.querySelector("#reservationForm");
const table = document.querySelector("#dataTable");
const jsonOutput = document.querySelector("#jsonOutput");
const eventLog = document.querySelector("#eventLog");
const searchBox = document.querySelector("#searchBox");
const docCount = document.querySelector("#docCount");
const resetBtn = document.querySelector("#resetDemo");
const presentBtn = document.querySelector("#presentMode");
const flowDetail = document.querySelector("#flowDetail");
const flowNodes = document.querySelectorAll(".flow-node");
const slides = [...document.querySelectorAll(".slide")];
const navLinks = [...document.querySelectorAll(".nav a")];
const dots = document.querySelector("#slideDots");

const flowText = {
  web: "La pantalla del usuario no necesita implementar todo el backend: envia una accion, por ejemplo crear una reserva.",
  sdk: "El SDK traduce esa accion en llamadas seguras a Appwrite. Tambien se puede usar REST o GraphQL.",
  appwrite: "Appwrite valida permisos, guarda el documento, administra usuarios y emite eventos.",
  services: "Los servicios trabajan juntos: Databases guarda datos, Auth protege usuarios, Storage guarda archivos y Functions ejecuta logica.",
};

function renderDots() {
  dots.innerHTML = "";
  slides.forEach((slide) => {
    const a = document.createElement("a");
    a.href = `#${slide.id}`;
    a.title = slide.dataset.title || slide.id;
    dots.appendChild(a);
  });
}

function visibleDocs() {
  const term = searchBox.value.trim().toLowerCase();
  if (!term) return docs;
  return docs.filter((doc) => {
    return `${doc.alumno} ${doc.recurso} ${doc.estado}`.toLowerCase().includes(term);
  });
}

function renderTable() {
  const rows = visibleDocs();
  docCount.textContent = `${rows.length} docs`;
  table.innerHTML = `
    <div class="thead"><span>Alumno</span><span>Recurso</span><span>Estado</span><span>JSON</span></div>
  `;
  rows.forEach((doc) => {
    const row = document.createElement("div");
    const statusClass = doc.estado === "confirmado" ? "ok" : "warn";
    row.innerHTML = `
      <span>${doc.alumno}</span>
      <span>${doc.recurso}</span>
      <span><span class="tag ${statusClass}">${doc.estado}</span></span>
      <button class="secondary" type="button">Ver</button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      selectedId = doc.$id;
      renderJson();
    });
    table.appendChild(row);
  });
}

function renderJson() {
  const selected = docs.find((doc) => doc.$id === selectedId) || docs[0];
  jsonOutput.textContent = JSON.stringify(selected, null, 2);
}

function pushEvent(text) {
  const item = document.createElement("div");
  const time = new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  item.textContent = `${time} | ${text}`;
  eventLog.prepend(item);
}

function createDoc(data) {
  const doc = {
    $id: `reserva_${String(docs.length + 1).padStart(3, "0")}`,
    alumno: data.get("student").trim(),
    recurso: data.get("resource"),
    fecha: data.get("date"),
    hora: data.get("time"),
    estado: "pendiente",
  };
  docs = [doc, ...docs];
  selectedId = doc.$id;
  renderTable();
  renderJson();
  pushEvent(`databases.*.collections.reservas.documents.${doc.$id}.create`);
}

function currentSlide() {
  let current = slides[0];
  const marker = window.scrollY + window.innerHeight * 0.35;
  slides.forEach((slide) => {
    if (slide.offsetTop <= marker) current = slide;
  });
  return current;
}

function alignCurrentSlide() {
  currentSlide().scrollIntoView({ behavior: "auto" });
}

function updateActiveSection() {
  const current = currentSlide();

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current.id}`);
  });

  [...dots.children].forEach((dot) => {
    dot.classList.toggle("active", dot.getAttribute("href") === `#${current.id}`);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  createDoc(new FormData(form));
});

resetBtn.addEventListener("click", () => {
  docs = [...initialDocs];
  selectedId = docs[0].$id;
  searchBox.value = "";
  eventLog.innerHTML = "";
  renderTable();
  renderJson();
  pushEvent("demo.reset");
});

searchBox.addEventListener("input", renderTable);

presentBtn.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    document.body.classList.toggle("presenting");
    alignCurrentSlide();
    presentBtn.textContent = document.body.classList.contains("presenting")
      ? "Salir de exposicion"
      : "Modo exposicion";
  }
});

document.addEventListener("fullscreenchange", () => {
  const isPresenting = Boolean(document.fullscreenElement);
  document.body.classList.toggle("presenting", isPresenting);
  alignCurrentSlide();
  presentBtn.textContent = isPresenting ? "Salir de exposicion" : "Modo exposicion";
});

flowNodes.forEach((node) => {
  node.addEventListener("click", () => {
    flowNodes.forEach((item) => item.classList.remove("selected"));
    node.classList.add("selected");
    flowDetail.textContent = flowText[node.dataset.flow];
  });
});

window.addEventListener("scroll", updateActiveSection, { passive: true });
window.addEventListener("resize", updateActiveSection);

window.addEventListener("keydown", (event) => {
  if (!["ArrowRight", "ArrowLeft", "PageDown", "PageUp"].includes(event.key)) return;
  const currentIndex = slides.findIndex((slide) => {
    const rect = slide.getBoundingClientRect();
    return rect.top <= 100 && rect.bottom > 100;
  });
  if (event.key === "ArrowRight" || event.key === "PageDown") {
    const next = slides[Math.min(slides.length - 1, currentIndex + 1)];
    next.scrollIntoView({ behavior: "smooth" });
  }
  if (event.key === "ArrowLeft" || event.key === "PageUp") {
    const prev = slides[Math.max(0, currentIndex - 1)];
    prev.scrollIntoView({ behavior: "smooth" });
  }
});

renderDots();
renderTable();
renderJson();
pushEvent("databases.*.collections.reservas.documents.subscribe");
updateActiveSection();
