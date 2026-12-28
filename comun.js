"use strict";
// =====================================================================
//  D.I.I. APPS (versión web para iPhone) — partes comunes:
//  pantallas, menú, ventanas, compartir/descargar archivos.
// =====================================================================

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const plural = (n, uno, varios) => n === 1 ? uno : varios;
const dos = x => String(x).padStart(2, "0");

// Cada mini app registra sus pantallas acá: VISTAS.nombre = () => html
const VISTAS = {};
// Y lo que hace cada botón: ACC.nombre = (boton) => {...}  (botón con data-acc="nombre")
const ACC = {};
// Código a correr después de dibujar una pantalla (si hace falta)
const DESPUES = {};
let vista = "menu";

function ir(v){ vista = v; render(); }
function render(){
  document.body.classList.toggle("modoCalc", vista === "calc");   // la calculadora tiene su propio fondo
  $("app").innerHTML = VISTAS[vista]();
  window.scrollTo(0, 0);
  DESPUES[vista]?.();
}

// ---- Menú principal (igual que en Android) ----
VISTAS.menu = () => `<div class="pag">
  <div class="logo">D.I.I. APPS</div><div class="raya"></div>
  <button class="menu" data-acc="irInsp"><i></i><span><b>Inspecciones</b><small>Constancia de verificación de instalaciones y medidas de seguridad</small></span></button>
  <button class="menu" data-acc="irCalc"><i></i><span><b>Calculadora de fechas</b><small>¿Qué fecha cae en 3, 6 o 12 meses?</small></span></button>
  <button class="menu" data-acc="abrirEst"><i></i><span><b>Estadísticas</b><small>Contador de intervenciones por año y mes</small></span></button>
</div>`;
ACC.menu = () => ir("menu");

// Un solo manejador para todos los botones de la app
document.addEventListener("click", e => {
  const b = e.target.closest("[data-acc]");
  if (!b || b.disabled || !$("app").contains(b)) return;
  ACC[b.dataset.acc]?.(b);
});

// ---------------------------------------------------------------------
//  Ventanas (en vez de alert/confirm, que en iPhone se ven mal)
//  botones: [texto, función, clase?, deshabilitado?]
// ---------------------------------------------------------------------
let accionesVentana = [];
function ventana(html, botones){
  accionesVentana = botones.map(b => b[1]);
  $("vent").innerHTML = html + `<div class="acc">${botones.map((b,i) =>
    `<button data-vb="${i}" class="${b[2]||""}" ${b[3] ? "disabled" : ""}>${esc(b[0])}</button>`).join("")}</div>`;
  $("velo").hidden = false;
}
function cerrarVentana(){ $("velo").hidden = true; $("vent").innerHTML = ""; $("vent").onclick = null; }
function aviso(titulo, texto){ ventana(`<h3>${esc(titulo)}</h3><div style="white-space:pre-line">${esc(texto)}</div>`, [["OK", cerrarVentana]]); }
function confirmar(titulo, texto, textoSi, siFn){
  ventana(`<h3>${esc(titulo)}</h3><div>${esc(texto)}</div>`, [["Cancelar", cerrarVentana], [textoSi, () => { cerrarVentana(); siFn(); }, "roj"]]);
}
$("velo").addEventListener("click", e => {
  if (e.target === $("velo")) { cerrarVentana(); return; }
  const b = e.target.closest("[data-vb]"); if (b) accionesVentana[+b.dataset.vb]();
});

// ---------------------------------------------------------------------
//  Compartir / descargar un archivo {nombre, blob}
// ---------------------------------------------------------------------
async function compartir(arch){
  const file = new File([arch.blob], arch.nombre, {type: arch.blob.type});
  // En iPhone abre el menú de compartir (WhatsApp, Guardar en Archivos, Mail...)
  if (navigator.canShare && navigator.canShare({files:[file]})) {
    try { await navigator.share({files:[file]}); return; } catch(e) { if (e.name === "AbortError") return; }
  }
  descargar(arch);
}
function descargar(arch){
  const url = URL.createObjectURL(arch.blob);
  const a = document.createElement("a"); a.href = url; a.download = arch.nombre; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function ventanaArchivo(titulo, arch){
  ventana(`<h3>${esc(titulo)}</h3><div class="sua">${esc(arch.nombre)}</div>`,
    [["Descargar", () => { descargar(arch); cerrarVentana(); }], ["Compartir", () => { compartir(arch); cerrarVentana(); }]]);
}

// Elegir un archivo para importar: abre el selector y le pasa el texto a "alLeer"
let alLeerArchivo = null;
function elegirArchivo(alLeer){
  alLeerArchivo = alLeer;
  $("archivo").value = "";   // si no, elegir dos veces el mismo archivo no avisa
  $("archivo").click();
}
$("archivo").addEventListener("change", async () => {
  const f = $("archivo").files[0]; if (!f || !alLeerArchivo) return;
  alLeerArchivo(await f.text());
});

// Nombre de archivo sin tildes ni símbolos raros
const nombreSeguro = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ._-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);

// Fecha de hoy en formato "2026-12-27" (hora local, no UTC)
function hoyISO(){ const d = new Date(); return `${d.getFullYear()}-${dos(d.getMonth()+1)}-${dos(d.getDate())}`; }
