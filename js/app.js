const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

$("#anio").textContent = new Date().getFullYear();
$$("[data-dato]").forEach((el) => { if (CENTRO[el.dataset.dato]) el.textContent = CENTRO[el.dataset.dato]; });
$$("[data-red]").forEach((el) => {
  const url = CENTRO[el.dataset.red];
  if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; }
});

/* Menú móvil */
const menu = $("#menu-movil"), botonMenu = $("#abrir-menu");
function alternarMenu(abrir) {
  menu.hidden = !abrir;
  botonMenu.setAttribute("aria-expanded", abrir);
  botonMenu.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
  $(".ico-abrir").classList.toggle("hidden", abrir);
  $(".ico-cerrar").classList.toggle("hidden", !abrir);
}
botonMenu.addEventListener("click", () => alternarMenu(menu.hidden));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) alternarMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) { alternarMenu(false); botonMenu.focus(); }
});

/* Visor de procedimientos */
const visor = $("#visor");
const textos = {
  endoscopia: "Una cámara delgada con luz entra por la boca y muestra en video el esófago, el estómago y el duodeno.",
  manga: "Se retira la parte punteada. El estómago queda como un tubo y te llenas con menos comida.",
  bypass: "La comida pasa de una bolsa pequeña directo al intestino. El resto del estómago queda en su lugar, sin recibir alimentos.",
  revision: "Se estudian los puntos marcados de una cirugía anterior, como la unión con el esófago o una manga dilatada.",
};
$$(".opcion").forEach((b) => b.addEventListener("click", () => {
  visor.dataset.estado = b.dataset.ver;
  $$(".opcion").forEach((o) => o.setAttribute("aria-pressed", o === b));
  $("#visor-texto").textContent = textos[b.dataset.ver];
}));
requestAnimationFrame(() => requestAnimationFrame(() => visor.classList.add("listo")));

/* Direcciones cortas: /servicios, /contacto... (las reconoce vercel.json)
   Al abrir el archivo con doble clic se usan enlaces normales con # */
const SECCIONES = ["inicio", "especialista", "servicios", "imc", "proceso", "testimonios", "preguntas", "contacto"];
const enServidor = location.protocol.startsWith("http");
function irA(id, { guardar = true, suave = true } = {}) {
  const destino = document.getElementById(id);
  destino.scrollIntoView({ behavior: suave ? "auto" : "instant" });
  destino.tabIndex = -1;
  destino.focus({ preventScroll: true });
  const ruta = id === "inicio" ? "/" : "/" + id;
  if (guardar && enServidor && location.pathname !== ruta) history.pushState(null, "", ruta);
}
const seccionActual = () => {
  const id = location.pathname.replace(/^\/|\/$/g, "") || location.hash.slice(1);
  return SECCIONES.includes(id) ? id : "inicio";
};
if (enServidor) {
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const id = a.getAttribute("href").slice(1);
    if (SECCIONES.includes(id)) { e.preventDefault(); irA(id); }
  });
  history.scrollRestoration = "manual";
  const ubicar = () => irA(seccionActual(), { guardar: false, suave: false });
  window.addEventListener("popstate", ubicar);
  if (seccionActual() !== "inicio") {
    ubicar();
    // Reajusta cuando cargan la tipografía y las imágenes, salvo que la persona ya se haya movido
    let movio = false;
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach((t) => addEventListener(t, () => { movio = true; }, { once: true, passive: true }));
    const reajustar = () => { if (!movio) ubicar(); };
    document.fonts.ready.then(reajustar);
    window.addEventListener("load", reajustar);
  }
}

/* Los botones de servicio llevan al formulario con la opción elegida */
$$("[data-servicio]").forEach((b) => b.addEventListener("click", () => {
  $("#servicio").value = b.dataset.servicio;
  irA("contacto");
  $("#nombre").focus({ preventScroll: true });
}));

/* IMC */
const numero = (v) => parseFloat(String(v).replace(",", "."));
$("#form-imc").addEventListener("submit", (e) => {
  e.preventDefault();
  const kg = numero($("#peso").value);
  let cm = numero($("#talla").value);
  if (cm > 0 && cm < 3) cm *= 100; // también acepta metros
  const okKg = kg >= 30 && kg <= 400, okCm = cm >= 120 && cm <= 230;
  $("#peso").setAttribute("aria-invalid", !okKg);
  $("#talla").setAttribute("aria-invalid", !okCm);
  const caja = $("#res-imc");
  if (!okKg || !okCm) {
    caja.innerHTML = '<p class="font-medium text-[#b3261e]"></p>';
    caja.firstChild.textContent = !okKg
      ? "Escribe tu peso en kilos, entre 30 y 400."
      : "Escribe tu talla en centímetros, entre 120 y 230.";
    $(okKg ? "#talla" : "#peso").focus();
    return;
  }
  const imc = Math.round((kg / (cm / 100) ** 2) * 10) / 10;
  const enf = $("#enfermedad").checked;
  let t;
  if (imc >= 35) t = "Con este IMC, la cirugía bariátrica puede ser una opción. Un especialista debe evaluar tu caso.";
  else if (imc >= 30 && enf) t = "Con este IMC y una enfermedad asociada, vale la pena evaluar si la cirugía es una opción.";
  else if (imc >= 30) t = "Con este IMC suele empezarse por tratamientos sin cirugía. Una consulta ayuda a definir el plan.";
  else if (imc >= 18.5) t = "Con este IMC normalmente no se indica cirugía bariátrica. Si te preocupa tu peso o tu digestión, consulta igual.";
  else t = "Este IMC está por debajo de lo esperado. Te recomendamos una consulta médica.";
  caja.innerHTML = '<div class="rounded-2xl bg-white p-6"><p class="text-lg font-semibold">Tu IMC es <span class="text-3xl font-extrabold text-azul"></span></p><p class="mt-2 leading-relaxed"></p><a href="#contacto" class="mt-3 inline-block py-2 font-bold text-azul underline underline-offset-4">Agendar consulta</a></div>';
  $("span", caja).textContent = imc.toFixed(1).replace(".", ",");
  $$("p", caja)[1].textContent = t;
});

/* Contacto */
const form = $("#form-contacto");
const reglas = {
  nombre: (el) => el.value.trim().length >= 3 ? "" : "Escribe tu nombre y apellido.",
  celular: (el) => { const n = el.value.replace(/\D/g, "").length; return n >= 9 && n <= 13 ? "" : "Escribe un celular de 9 dígitos."; },
  acepto: (el) => el.checked ? "" : "Marca esta casilla para poder coordinar tu cita.",
};
function validar(id) {
  const el = $("#" + id), m = reglas[id](el);
  el.setAttribute("aria-invalid", !!m);
  $("#e-" + id).textContent = m;
  return !m;
}
Object.keys(reglas).forEach((id) => $("#" + id).addEventListener("input", (e) => {
  if (e.target.getAttribute("aria-invalid") === "true") validar(id);
}));
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const malos = Object.keys(reglas).filter((id) => !validar(id));
  const estado = $("#estado-form");
  estado.textContent = "";
  if (malos.length) return $("#" + malos[0]).focus();
  if (!CENTRO.whatsapp) {
    estado.textContent = "Tus datos están completos, pero este sitio aún no tiene configurado el número de WhatsApp. No se envió nada.";
    return;
  }
  const d = Object.fromEntries(new FormData(form));
  const texto = [`Hola, soy ${d.nombre.trim()}. Quiero agendar una consulta.`, `Servicio: ${d.servicio}`, `Celular: ${d.celular.trim()}`, d.mensaje.trim() && `Mensaje: ${d.mensaje.trim()}`].filter(Boolean).join("\n");
  window.open(`https://wa.me/${CENTRO.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  estado.textContent = "Abrimos WhatsApp en otra pestaña. Envía el mensaje para completar tu solicitud.";
});

/* Legal */
$$("[data-legal]").forEach((b) => b.addEventListener("click", () => {
  const d = $("#" + b.dataset.legal);
  d.showModal();
  d.scrollTop = 0;
}));
$$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

/* Hoja de reclamación: solo se imprime, no se guarda ni se envía */
const reclamo = $("#form-reclamo");
function validarReclamo(el) {
  const m = el.value.trim() ? "" : el.dataset.requerido;
  el.setAttribute("aria-invalid", !!m);
  $("#e-" + el.id).textContent = m;
  return !m;
}
$$("[data-requerido]", reclamo).forEach((el) => el.addEventListener("input", () => {
  if (el.getAttribute("aria-invalid") === "true") validarReclamo(el);
}));
reclamo.addEventListener("submit", (e) => {
  e.preventDefault();
  const malos = $$("[data-requerido]", reclamo).filter((el) => !validarReclamo(el));
  if (malos.length) return malos[0].focus();
  const lista = $("#hoja dl");
  lista.replaceChildren();
  $$(".campo", reclamo).forEach((el) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = $(`label[for="${el.id}"]`).textContent;
    dd.textContent = (el.type === "date" ? el.value.split("-").reverse().join("/") : el.value.trim()) || "No indicado";
    lista.append(dt, dd);
  });
  const dt = document.createElement("dt"), dd = document.createElement("dd");
  dt.textContent = "Autoriza recibir el resultado por correo";
  dd.textContent = $("#r-email-ok").checked ? "Sí" : "No";
  lista.append(dt, dd);
  document.body.classList.add("imprimir-hoja");
  window.print();
});
window.addEventListener("afterprint", () => {
  document.body.classList.remove("imprimir-hoja");
  $("#hoja dl").replaceChildren();
});
