"use strict";

// =====================================================================
//  D.I.I. APPS (versión web para iPhone) — mini app Estadísticas
//  Mismos datos, mismo formato de archivo y mismo PDF que la app de Android.
// =====================================================================

// ---- Las 18 categorías (mismos ids que en Android: no cambiarlos) ----
const CATS = [
 ["traslados","Traslados de cadáver"],["inundacion","Intervención de inundación"],["ahogadas","Personas ahogadas"],
 ["salvamentos","Salvamentos de personas"],["ger","Grupo Especial de Rescate"],["inc_viv","Incendios de viviendas e inmuebles"],
 ["inc_auto","Incendios automotores"],["q_cana","Quema de caña"],["q_pastizal","Quema de pastizal"],
 ["q_cubiertas","Quema de cubiertas"],["q_basura","Quema de basura"],["ordenes","Órdenes de serv. (drizas, proveer agua, etc.)"],
 ["abejas","Exterminio de abejas"],["explosivos","Explosivos"],["p_pastizales","Pericias de pastizales"],
 ["p_canaverales","Pericias de cañaverales"],["p_inmuebles","Pericias de inmuebles, vehículos, etc."],["dimap","Di.Ma.P"]
];
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const MES_CORTO = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const ESTADOS = {PENDIENTE:"Pendiente", INCOMPLETO:"Incompleto", COMPLETO:"Completo"};
const FORMATO = "DII-estadistica";
const MAXIMO = 99999;

// Datos de base: enero a noviembre 2026 (pasados del PDF original)
// (vienen en datos-base.js, si se subió; si no, se cargan con Importar)


// ---------------------------------------------------------------------
//  Datos
// ---------------------------------------------------------------------
function mesVacio(){ return {conteos:{}, responsable:"", estado:"PENDIENTE", actualizado:0, donde:{dia:"",apartado:"",hora:"",nota:""}}; }
function normMes(m){
  const v = mesVacio(); if (!m) return v;
  const c = {}; for (const [id] of CATS) { const n = parseInt(m.conteos?.[id]) || 0; if (n > 0) c[id] = Math.min(n, MAXIMO); }
  for (const k in (m.conteos||{})) if (!(k in c) && (parseInt(m.conteos[k])||0) > 0) c[k] = parseInt(m.conteos[k]);
  return {conteos:c, responsable:String(m.responsable||""), estado: ESTADOS[m.estado] ? m.estado : "PENDIENTE",
          actualizado: Number(m.actualizado)||0,
          donde:{dia:String(m.donde?.dia||""),apartado:String(m.donde?.apartado||""),hora:String(m.donde?.hora||""),nota:String(m.donde?.nota||"")}};
}
const cant = (m, id) => m.conteos[id] || 0;
const totalMes = m => CATS.reduce((s,[id]) => s + cant(m,id), 0);
const dondeVacio = d => !d.dia.trim() && !d.apartado.trim() && !d.hora.trim() && !d.nota.trim();
const tieneAlgo = m => totalMes(m) > 0 || !dondeVacio(m.donde) || m.estado !== "PENDIENTE" || m.responsable.trim() !== "";
function mismoContenido(a, b){
  const ca = CATS.map(([id]) => cant(a,id)).join(","), cb = CATS.map(([id]) => cant(b,id)).join(",");
  return ca === cb && a.estado === b.estado && a.responsable.trim() === b.responsable.trim() && JSON.stringify(a.donde) === JSON.stringify(b.donde);
}
function anioVacio(anio){ return {formato:FORMATO, anio, actualizado:0, meses:{}}; }
const mes = (a, n) => normMes(a.meses[n]);
const totalAnio = a => [...Array(12)].reduce((s,_,i) => s + totalMes(mes(a,i+1)), 0);
const mesesConDatos = a => [...Array(12)].map((_,i)=>i+1).filter(n => totalMes(mes(a,n)) > 0);

// Guardado en el celu (cada año en su propia clave, como un archivo por año)
const CLAVE = anio => "dii-est-" + anio;
function cargar(anio){
  try { const t = localStorage.getItem(CLAVE(anio)); if (!t) return null; const o = JSON.parse(t); if (o.formato !== FORMATO) return null; return o; }
  catch(e){ return null; }
}
function guardar(a){
  try { localStorage.setItem(CLAVE(a.anio), JSON.stringify(a)); }
  catch(e){ aviso("No se pudo guardar", "El celu no dejó guardar los datos. Exportá el año como copia de seguridad."); }
}
function listaAnios(){
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("dii-est-")) { const a = cargar(parseInt(k.slice(8))); if (a) out.push(a); }
  }
  return out.sort((x,y) => y.anio - x.anio);
}
// Cambio hecho en este celu: anota la fecha del mes
function conMes(a, n, m){ const ahora = Date.now(); m.actualizado = ahora; a.meses[n] = m; a.actualizado = ahora; return a; }

// ---------------------------------------------------------------------
//  Importar / exportar (mismo formato que Android)
// ---------------------------------------------------------------------
function leerArchivo(texto){
  const o = JSON.parse(texto);
  if (o.formato !== FORMATO) throw new Error("El archivo no es una estadística de D.I.I.");
  const anio = parseInt(o.anio); if (!anio) throw new Error("El archivo no tiene el año.");
  const a = anioVacio(anio); a.actualizado = Number(o.actualizado)||0;
  for (const k in (o.meses||{})) { const n = parseInt(k); if (n >= 1 && n <= 12) a.meses[n] = normMes(o.meses[k]); }
  return a;
}
function planImportacion(local, entrante){
  const plan = [];
  for (let n = 1; n <= 12; n++) {
    const e = mes(entrante, n); if (!tieneAlgo(e)) continue;
    const l = local ? mes(local, n) : mesVacio();
    const caso = !tieneAlgo(l) ? "AGREGAR" : mismoContenido(l, e) ? "IGUAL" : "CONFLICTO";
    plan.push({mes:n, caso, local:l, entrante:e});
  }
  return plan;
}
function aplicarImportacion(anio, elegidos){
  const a = cargar(anio) || anioVacio(anio);
  elegidos.forEach(p => { a.meses[p.mes] = p.entrante; });   // conserva la fecha original del mes
  a.actualizado = Date.now(); guardar(a); return a;
}
function exportarAnio(a){
  const o = Object.assign({}, a, {tipo:"anio"});
  return {nombre:`Estadistica DII ${a.anio}.json`, blob:new Blob([JSON.stringify(o,null,2)],{type:"application/json"})};
}
function exportarMes(a, n){
  const o = {formato:FORMATO, anio:a.anio, actualizado:a.actualizado, meses:{[n]:mes(a,n)}, tipo:"mes"};
  return {nombre:`Estadistica DII ${a.anio} - ${MESES[n-1]}.json`, blob:new Blob([JSON.stringify(o,null,2)],{type:"application/json"})};
}
function fechaCambio(ms){
  if (!ms) return "sin fecha";
  const d = new Date(ms), p = x => String(x).padStart(2,"0");
  return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// Datos de base: se cargan UNA sola vez y solo en meses vacíos (nunca pisan nada)
function aplicarDatosBase(){
  if (typeof window.BASE_2026 === "undefined" || localStorage.getItem("dii-base-2026")) return;
  try {
    const base = leerArchivo(JSON.stringify(window.BASE_2026));
    const nuevos = planImportacion(cargar(base.anio), base).filter(p => p.caso === "AGREGAR");
    if (nuevos.length) aplicarImportacion(base.anio, nuevos);
    localStorage.setItem("dii-base-2026", "1");
  } catch(e) {}
}

// Verificación antes del PDF: los totales calculados por dos caminos tienen que coincidir
function verificar(a){
  const prob = [], ids = new Set(CATS.map(c => c[0]));
  for (let n = 1; n <= 12; n++) {
    const m = mes(a,n);
    const directa = Object.entries(m.conteos).filter(([k]) => ids.has(k)).reduce((s,[,v]) => s+v, 0);
    if (directa !== totalMes(m)) prob.push(`${MESES[n-1]}: la suma de categorías (${directa}) no da el total (${totalMes(m)}).`);
    if (Object.values(m.conteos).some(v => v < 0)) prob.push(`${MESES[n-1]}: hay un número negativo.`);
  }
  const porMeses = [...Array(12)].reduce((s,_,i) => s + totalMes(mes(a,i+1)), 0);
  const porCats = CATS.reduce((s,[id]) => s + [...Array(12)].reduce((t,_,i) => t + cant(mes(a,i+1),id), 0), 0);
  if (porMeses !== porCats || porMeses !== totalAnio(a)) prob.push(`El total del año no coincide: por meses ${porMeses}, por categorías ${porCats}.`);
  return prob;
}

// ---------------------------------------------------------------------
//  PDF (mismo diseño que Android): página 1 tabla resumen + una página por mes
// ---------------------------------------------------------------------
function armarPdf(a){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:"pt", format:"a4"});
  const X = 42, W = 511, meses = mesesConDatos(a);
  const wMes = 29, wTot = 40, wCat = W - meses.length * wMes - wTot;
  const cero = n => n === 0 ? "–" : String(n);

  doc.setFont("helvetica","bold"); doc.setFontSize(18);
  doc.text(`ESTADÍSTICA ANUAL ${a.anio}`, X + W/2, 60, {align:"center"});
  doc.setFontSize(13); doc.text("Resumen de totales", X, 90);
  let y = 100;
  doc.setLineWidth(0.5); doc.setDrawColor(160);

  function fila(celdas, alto, fondo, negritaCat, colorTexto){
    if (fondo) { doc.setFillColor(...fondo); doc.rect(X, y, W, alto, "F"); }
    let cx = X;
    celdas.forEach((t, k) => {
      const w = k === 0 ? wCat : (k === celdas.length-1 ? wTot : wMes);
      doc.rect(cx, y, w, alto);
      doc.setTextColor(...colorTexto); doc.setFontSize(7.5);
      if (k === 0) {
        doc.setFont("helvetica", negritaCat ? "bold" : "normal");
        const lineas = doc.splitTextToSize(t, w - 8);
        const arr = y + (alto - lineas.length * 9.5) / 2 + 7.5;
        lineas.forEach((l,i) => doc.text(l, cx + 5, arr + i * 9.5));
      } else {
        doc.setFont("helvetica", (negritaCat || k === celdas.length-1) ? "bold" : "normal");
        doc.text(t, cx + w/2, y + alto/2 + 3, {align:"center"});
      }
      cx += w;
    });
    y += alto;
  }
  fila(["Categoría", ...meses.map(n => MES_CORTO[n-1]), "TOTAL"], 20, [31,58,95], true, [255,255,255]);
  CATS.forEach(([id, nombre]) => {
    doc.setFontSize(7.5); doc.setFont("helvetica","normal");
    const alto = Math.max(18, doc.splitTextToSize(nombre, wCat - 8).length * 9.5 + 8);
    const total = [...Array(12)].reduce((s,_,i) => s + cant(mes(a,i+1),id), 0);
    fila([nombre, ...meses.map(n => cero(cant(mes(a,n),id))), cero(total)], alto, null, false, [0,0,0]);
  });
  fila(["TOTAL DEL MES", ...meses.map(n => String(totalMes(mes(a,n)))), String(totalAnio(a))], 18, [227,232,239], true, [0,0,0]);

  // Una página por mes con datos
  meses.forEach(n => {
    const m = mes(a,n);
    doc.addPage(); doc.setTextColor(0);
    const par = [m.responsable.trim(), ESTADOS[m.estado]].filter(Boolean).join(" – ");
    doc.setFont("helvetica","bold"); doc.setFontSize(14);
    doc.text(`${MESES[n-1].toUpperCase()} (${par})`, X, 60);
    let yy = 88; doc.setFontSize(10);
    CATS.forEach(([id, nombre]) => {
      const et = nombre + ": ";
      doc.setFont("helvetica","bold"); doc.text(et, X, yy);
      const w = doc.getTextWidth(et);
      doc.setFont("helvetica","normal"); doc.text(cero(cant(m,id)), X + w, yy);
      yy += 18;
    });
    doc.setFont("helvetica","bold"); doc.text(`TOTAL ${MESES[n-1].toUpperCase()}: ${totalMes(m)}`, X, yy + 4);
  });

  // Pie "Página x de y"
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) { doc.setPage(i); doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(128); doc.text(`Página ${i} de ${total}`, X + W, 815, {align:"right"}); }
  return {nombre:`Estadistica_Anual_${a.anio}.pdf`, blob:doc.output("blob")};
}

// ---------------------------------------------------------------------
//  Pantallas
// ---------------------------------------------------------------------
const hoy = new Date();
let anioAbierto = null, mesAbierto = hoy.getMonth() + 1, datos = null, resumenDesde = "anios";

VISTAS.anios = function vAnios(){
  const anios = listaAnios(), actual = hoy.getFullYear();
  return `<div class="pag">
    <div class="barra"><button class="link" data-acc="menu">← Menú</button><h1>Estadísticas</h1></div>
    <div class="fila">
      <button class="btn pri" data-acc="abrir" data-anio="${actual}">Abrir año actual (${actual})</button>
      <button class="btn" data-acc="otroAnio">+ Otro año</button>
      <button class="btn" data-acc="importar">Importar</button>
    </div>
    ${anios.length ? "" : `<p class="sua">Todavía no hay años guardados. Tocá "Abrir año actual" para empezar a contar.</p>`}
    ${anios.map(a => {
      const n = mesesConDatos(a).length, t = totalAnio(a), ult = mesesConDatos(a).slice(-1)[0];
      return `<div class="card"><i></i><div>
        <div style="font-size:26px;font-weight:800">${a.anio}</div>
        <div class="sua" style="font-size:14px">${t} ${plural(t,"intervención","intervenciones")} · ${n} ${plural(n,"mes","meses")} con datos</div>
        ${ult ? `<div class="sua" style="font-size:13px">Último mes cargado: ${MESES[ult-1]}</div>` : ""}
        <div class="fila" style="margin-top:10px">
          <button class="btn" data-acc="abrir" data-anio="${a.anio}">Abrir</button>
          <button class="btn" data-acc="resumen" data-anio="${a.anio}">Resumen</button>
          <button class="btn" data-acc="pdf" data-anio="${a.anio}">PDF</button>
          <button class="btn" data-acc="expAnio" data-anio="${a.anio}">Exportar año</button>
          <button class="btn roj" data-acc="borrarAnio" data-anio="${a.anio}">Borrar año</button>
        </div></div></div>`;
    }).join("")}
  </div>`;
}

VISTAS.contador = function vContador(){
  const m = mes(datos, mesAbierto), d = m.donde;
  const resumen = [d.dia.trim() && `Quedé en el día ${esc(d.dia.trim())}`, d.apartado.trim() && esc(d.apartado.trim()), d.hora.trim() && esc(d.hora.trim())].filter(Boolean).join(" – ");
  return `<div class="pag conTotales">
    <div class="barra"><button class="link" data-acc="anios">← Años</button><h1>${datos.anio}</h1>
      <button class="link" data-acc="resumen" data-anio="${datos.anio}">Resumen</button>
      <button class="link b" data-acc="pdf" data-anio="${datos.anio}">PDF</button></div>
    <div class="meses">
      <button class="cuad" data-acc="mesAnt" ${mesAbierto <= 1 ? "disabled" : ""}>‹</button>
      <h2>${MESES[mesAbierto-1]}</h2>
      <button class="cuad" data-acc="mesSig" ${mesAbierto >= 12 ? "disabled" : ""}>›</button>
    </div>
    <button class="donde" data-acc="donde"><small>DÓNDE QUEDÉ</small>
      ${dondeVacio(d) ? `<span class="sua">Tocá para anotar dónde quedaste</span>` :
        `${resumen ? `<b>${resumen}</b>` : ""}${d.nota.trim() ? `<div class="sua">${esc(d.nota)}</div>` : ""}`}
    </button>
    <label class="et" for="resp">Responsable del mes</label>
    <input id="resp" class="campo" value="${esc(m.responsable)}" autocomplete="off">
    <span class="et">Estado</span>
    <div class="chips" id="estados">${vEstados(m)}</div>
    ${CATS.map(([id, nombre]) => {
      const n = cant(m, id);
      return `<div class="cat"><span>${esc(nombre)}</span>
        <button class="cuad" data-acc="menos" data-id="${id}" ${n <= 0 ? "disabled" : ""}>−</button>
        <input class="num" data-num="${id}" value="${n}" inputmode="numeric" pattern="[0-9]*" autocomplete="off">
        <button class="cuad nar" data-acc="mas" data-id="${id}">+</button></div>`;
    }).join("")}
    <div class="fila" style="margin-top:16px">
      <button class="btn" data-acc="expMes">Exportar ${MESES[mesAbierto-1]}</button>
      <button class="btn roj" data-acc="reiniciar">Reiniciar mes</button>
    </div>
  </div>
  <div class="totales"><div><small>TOTAL DEL MES</small><b id="totMes">${totalMes(m)}</b></div>
    <div style="text-align:right"><small>TOTAL DEL AÑO</small><b id="totAnio" style="color:var(--naranja)">${totalAnio(datos)}</b></div></div>`;
}
function vEstados(m){
  return Object.keys(ESTADOS).map(e => `<button class="chip ${m.estado === e ? "on" : ""}" data-acc="estado" data-e="${e}">${ESTADOS[e]}</button>`).join("");
}

VISTAS.resumen = function vResumen(){
  const a = datos, meses = mesesConDatos(a);
  const cero = n => n === 0 ? "–" : n;
  return `<div class="pag">
    <div class="barra"><button class="link" data-acc="volverResumen">← Volver</button><h1>Resumen ${a.anio}</h1>
      <button class="link b" data-acc="pdf" data-anio="${a.anio}">PDF</button></div>
    ${!meses.length ? `<p class="sua">Este año todavía no tiene datos.</p>` : `
    <p class="sua" style="font-size:13px;margin-top:0">Deslizá de costado para ver todos los meses.</p>
    <div class="scroll"><table>
      <tr><th>Categoría</th>${meses.map(n => `<th>${MES_CORTO[n-1]}</th>`).join("")}<th>TOTAL</th></tr>
      ${CATS.map(([id, nombre]) => {
        const tot = [...Array(12)].reduce((s,_,i) => s + cant(mes(a,i+1),id), 0);
        return `<tr><td>${esc(nombre)}</td>${meses.map(n => `<td>${cero(cant(mes(a,n),id))}</td>`).join("")}<td>${cero(tot)}</td></tr>`;
      }).join("")}
      <tr class="tot"><td>TOTAL DEL MES</td>${meses.map(n => `<td>${totalMes(mes(a,n))}</td>`).join("")}<td>${totalAnio(a)}</td></tr>
    </table></div>`}
  </div>`;
}

// ---------------------------------------------------------------------
//  Cambios en el contador (se guardan en cada toque)
// ---------------------------------------------------------------------
function cambiarMes(m){
  // Si estaba "Pendiente" y se carga la primera intervención, pasa a "Incompleto"
  if (m.estado === "PENDIENTE" && totalMes(m) > 0) m.estado = "INCOMPLETO";
  conMes(datos, mesAbierto, m); guardar(datos);
  $("totMes").textContent = totalMes(m); $("totAnio").textContent = totalAnio(datos);
  $("estados").innerHTML = vEstados(m);
}
function ponerCantidad(id, n, refrescarCampo){
  const m = mes(datos, mesAbierto);
  n = Math.max(0, Math.min(MAXIMO, n|0));
  if (n > 0) m.conteos[id] = n; else delete m.conteos[id];
  cambiarMes(m);
  const campo = document.querySelector(`[data-num="${id}"]`);
  if (refrescarCampo && campo) campo.value = n;
  const menos = document.querySelector(`[data-acc="menos"][data-id="${id}"]`);
  if (menos) menos.disabled = n <= 0;
}

// ---------------------------------------------------------------------
//  Acciones de los botones
// ---------------------------------------------------------------------
function abrirAnio(anio, v){ datos = cargar(anio) || anioVacio(anio); anioAbierto = anio; mesAbierto = anio === hoy.getFullYear() ? hoy.getMonth()+1 : 1; ir(v); }
function hacerPdf(anio){
  const a = (vista !== "anios" && datos && datos.anio === anio) ? datos : cargar(anio);
  if (!a || !mesesConDatos(a).length) { aviso("PDF", "Ese año no tiene datos todavía."); return; }
  const p = verificar(a);
  if (p.length) { aviso("Los totales no coinciden", "No se armó el PDF:\n\n" + p.join("\n")); return; }
  try { ventanaArchivo("PDF listo", armarPdf(a)); } catch(e) { aviso("PDF", "No se pudo armar el PDF."); }
}

Object.assign(ACC, {
  abrirEst(){ ir("anios"); },
  anios(){ ir("anios"); },
  abrir(b){ abrirAnio(+b.dataset.anio, "contador"); },
  resumen(b){ resumenDesde = vista === "contador" ? "contador" : "anios"; if (vista === "contador") ir("resumen"); else abrirAnio(+b.dataset.anio, "resumen"); },
  volverResumen(){ ir(resumenDesde === "contador" ? "contador" : "anios"); },
  pdf(b){ hacerPdf(+b.dataset.anio); },
  expAnio(b){ const a = cargar(+b.dataset.anio); if (a) ventanaArchivo("Exportación lista", exportarAnio(a)); },
  expMes(){ const m = mes(datos, mesAbierto); if (!tieneAlgo(m)) { aviso("Exportar", "Ese mes está vacío."); return; } ventanaArchivo("Exportación lista", exportarMes(datos, mesAbierto)); },
  mesAnt(){ if (mesAbierto > 1) { mesAbierto--; render(); } },
  mesSig(){ if (mesAbierto < 12) { mesAbierto++; render(); } },
  mas(b){ const id = b.dataset.id; ponerCantidad(id, cant(mes(datos,mesAbierto), id) + 1, true); },
  menos(b){ const id = b.dataset.id; ponerCantidad(id, cant(mes(datos,mesAbierto), id) - 1, true); },
  estado(b){ const m = mes(datos, mesAbierto); m.estado = b.dataset.e; conMes(datos, mesAbierto, m); guardar(datos); $("estados").innerHTML = vEstados(m); },
  importar(){ elegirArchivo(importarEstadistica); },
  donde(){
    const d = mes(datos, mesAbierto).donde;
    ventana(`<h3>Dónde quedé — ${MESES[mesAbierto-1]}</h3>
      <label>Día</label><input id="dDia" class="campo" inputmode="numeric" maxlength="2" value="${esc(d.dia)}">
      <label>Apartado (ej: Guardia urbana)</label><input id="dAp" class="campo" value="${esc(d.apartado)}">
      <label>Hora (ej: 21:00)</label><input id="dHora" class="campo" inputmode="numeric" maxlength="5" value="${esc(d.hora)}">
      <label>Nota</label><textarea id="dNota" class="campo" rows="2" style="padding:10px 12px">${esc(d.nota)}</textarea>`,
      [["Cancelar", cerrarVentana], ["Guardar", () => {
        const m = mes(datos, mesAbierto);
        m.donde = {dia:$("dDia").value.replace(/\D/g,"").slice(0,2), apartado:$("dAp").value.trim(),
                   hora:$("dHora").value.replace(/[^\d:]/g,"").slice(0,5), nota:$("dNota").value.trim()};
        conMes(datos, mesAbierto, m); guardar(datos); cerrarVentana(); render();
      }]]);
  },
  reiniciar(){
    ventana(`<h3>Reiniciar mes</h3><div>¿Reiniciar ${MESES[mesAbierto-1]} ${datos.anio}? Todas las categorías vuelven a 0 y el estado a Pendiente. No se puede deshacer.</div>`,
      [["Cancelar", cerrarVentana], ["Reiniciar", () => {
        const viejo = mes(datos, mesAbierto), m = mesVacio();
        m.responsable = viejo.responsable; m.donde = viejo.donde;
        conMes(datos, mesAbierto, m); guardar(datos); cerrarVentana(); render();
      }, "roj"]]);
  },
  otroAnio(){
    ventana(`<h3>Abrir otro año</h3><input id="nAnio" class="campo" inputmode="numeric" maxlength="4" placeholder="Ej: 2025">`,
      [["Cancelar", cerrarVentana], ["Abrir", () => {
        const n = parseInt($("nAnio").value); if (!(n >= 2000 && n <= 2100)) return;
        cerrarVentana(); abrirAnio(n, "contador");
      }]]);
    setTimeout(() => $("nAnio") && $("nAnio").focus(), 50);
  },
  borrarAnio(b){
    const anio = +b.dataset.anio;
    ventana(`<h3>Borrar año ${anio}</h3><div>Se va a borrar TODA la estadística de ${anio} (los 12 meses). No se puede deshacer.</div>`,
      [["Cancelar", cerrarVentana], ["Sí, borrar", () => {
        // Segundo aviso: los botones se invierten de lugar para que dos toques rápidos no borren
        ventana(`<h3>¿Seguro? Última confirmación</h3><div>Vas a borrar definitivamente el año ${anio}. Si no exportaste una copia, se pierde.</div>`,
          [["Borrar definitivamente", () => { localStorage.removeItem(CLAVE(anio)); cerrarVentana(); render(); }, "roj"], ["Cancelar", cerrarVentana]]);
      }, "roj"]]);
  }
});

// Escribir el número a mano: al tocarlo se selecciona entero, así lo que escribís lo reemplaza
document.addEventListener("focusin", e => {
  if (vista === "contador" && e.target.matches?.(".num")) { const el = e.target; setTimeout(() => { try { el.setSelectionRange(0, el.value.length); } catch(x){} }, 0); }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (vista === "contador" && t.matches?.(".num")) {
    const limpio = t.value.replace(/\D/g, "").slice(0, 5);
    if (limpio !== t.value) t.value = limpio;
    ponerCantidad(t.dataset.num, parseInt(limpio) || 0, false);
  } else if (t.id === "resp" && vista === "contador") {
    const m = mes(datos, mesAbierto); m.responsable = t.value; cambiarMes(m);
  }
});
document.addEventListener("focusout", e => {
  if (e.target.matches?.(".num") && e.target.value === "") e.target.value = "0";
});

// ---------------------------------------------------------------------
//  Importar: elegir archivo → vista previa mes por mes → aplicar lo elegido
// ---------------------------------------------------------------------
function importarEstadistica(texto){
  let entrante;
  try { entrante = leerArchivo(texto); }
  catch(e) { aviso("Importar", e.message && e.message.includes("D.I.I.") ? e.message : "No se pudo leer el archivo. Fijate que sea una exportación de Estadística de D.I.I."); return; }
  vistaPrevia(entrante.anio, planImportacion(cargar(entrante.anio), entrante));
}
function vistaPrevia(anio, plan){
  const traer = {}; plan.forEach(p => traer[p.mes] = p.caso === "AGREGAR");
  function dibujar(){
    const elegidos = plan.filter(p => p.caso !== "IGUAL" && traer[p.mes]);
    const html = `<h3>Importar Estadística ${anio}</h3>` + (plan.length ? "" : `<div>El archivo no trae meses con datos.</div>`) +
      plan.map(p => {
        const nom = MESES[p.mes-1];
        if (p.caso === "AGREGAR") return `<div class="imp" data-tog="${p.mes}" style="display:flex;gap:10px;align-items:center;cursor:pointer">
            <span class="caja ${traer[p.mes] ? "on" : ""}">${traer[p.mes] ? "✓" : ""}</span>
            <div><b>${nom}</b><div class="sua" style="font-size:13px">Se agrega (${totalMes(p.entrante)} intervenciones)</div></div></div>`;
        if (p.caso === "IGUAL") return `<div class="imp"><b>${nom}</b><div class="sua" style="font-size:13px">Ya lo tenés igual, no hace falta</div></div>`;
        return `<div class="imp"><b style="color:var(--naranja)">⚠ ${nom}: los dos tienen datos distintos</b>
            <div class="sua" style="font-size:13px">Tuyo: ${totalMes(p.local)} (cambiado ${fechaCambio(p.local.actualizado)})<br>Importado: ${totalMes(p.entrante)} (cambiado ${fechaCambio(p.entrante.actualizado)})</div>
            <div class="chips" style="margin-top:6px"><button class="chip ${!traer[p.mes] ? "on" : ""}" data-elige="${p.mes}" data-v="0">Mío</button>
            <button class="chip ${traer[p.mes] ? "on" : ""}" data-elige="${p.mes}" data-v="1">Importado</button></div></div>`;
      }).join("");
    ventana(html, [["Cancelar", cerrarVentana],
      [elegidos.length ? `Importar seleccionados (${elegidos.length})` : "Nada para importar", () => {
        if (!elegidos.length) return;
        aplicarImportacion(anio, elegidos); cerrarVentana();
        aviso("Importar", `Se importaron en ${anio}: ` + elegidos.map(p => MESES[p.mes-1]).join(", "));
        if (vista === "anios") render();
      }, "", !elegidos.length]]);
    $("vent").onclick = e => {
      const t = e.target.closest("[data-tog]"), c = e.target.closest("[data-elige]");
      if (t) { traer[t.dataset.tog] = !traer[t.dataset.tog]; dibujar(); }
      if (c) { traer[c.dataset.elige] = c.dataset.v === "1"; dibujar(); }
    };
  }
  dibujar();
}
// Al cerrar cualquier ventana, se saca el manejador de la vista previa

aplicarDatosBase();
