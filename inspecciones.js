"use strict";
// =====================================================================
//  Mini app INSPECCIONES (igual que en Android).
//  La planilla (SECCIONES) está copiada automáticamente de Formulario.kt
//  de la app de Android, así los textos son idénticos.
// =====================================================================

const Tipo = {TEXTO:"TEXTO", NUMERO:"NUMERO", TEL:"TEL", FECHA_HORA:"FECHA_HORA", AREA:"AREA",
              SINO:"SINO", UNA:"UNA", VARIAS:"VARIAS", SUBTITULO:"SUBTITULO", EXTINTORES:"EXTINTORES"};
// Mismas "herramientas" que en Kotlin, para poder copiar la lista tal cual
const listOf = (...a) => a;
const Campo = (id, etiqueta, tipo = Tipo.TEXTO, opciones = []) => ({id, etiqueta, tipo, opciones});
const texto = (i, l) => Campo(i, l);
const numero = (i, l) => Campo(i, l, Tipo.NUMERO);
const area = (i, l) => Campo(i, l, Tipo.AREA);
const sino = (i, l) => Campo(i, l, Tipo.SINO, ["SI", "NO"]);
const una = (i, l, ...o) => Campo(i, l, Tipo.UNA, o);
const varias = (i, l, ...o) => Campo(i, l, Tipo.VARIAS, o);
const Seccion = (hoja, nombre, ...resto) => {
  const textos = resto.filter(x => typeof x === "string");
  return {hoja, nombre, titulo: textos[0] || "", subtitulo: textos[1] || "", campos: resto.find(Array.isArray)};
};

// ---- Planilla (copiada de Formulario.kt) ----
const SECCIONES = listOf(
    // ---------------- HOJA 1 ----------------
    Seccion(1, "Local", listOf(
        texto("local", "LOCAL:"),
        texto("uso", "USO"),
        texto("dir", "DIRECCION"),
        texto("prop", "PROPIETARIO"),
        Campo("tel", "TEL.:", Tipo.TEL),
        Campo("fecha", "FECHA Y HORA DE LA INSPECCION:", Tipo.FECHA_HORA),
        texto("aten", "ATENDIDO POR:"),
        sino("carpeta", "CUENTA CON CARPETA DE ASESORAMIENTO TÉCNICO CONTRA INCENDIO")
    )),
    Seccion(1, "Profesional", "DATOS DEL PROFESIONAL FIRMANTE:", listOf(
        texto("pnom", "APELLIDO Y NOMBRE:"),
        texto("pesp", "ESPECIALIDAD"),
        texto("pmp", "MPN°")
    )),
    Seccion(1, "Descripción", "- DESCRIPCIÓN DEL LOCAL:", listOf(
        varias("plantas", "", "SUBSUELO", "PLANTA BAJA", "1° PISO", "2° PISO", "OTROS"),
        numero("sup", "SUPERFICIE TOTAL DEL LOCAL"),
        numero("supu", "SUPERFICIE A UTILIZAR:"),
        texto("fo", "FACTOR DE OCUPACIÓN:"),
        numero("cf", "CARGA DE FUEGO ( Kg/ m2 )"),
        texto("riesgo", "TIPO DE RIESGO:")
    )),
    Seccion(1, "Sistema estable", "A.- MEDIOS DE PROTECCIÓN CONTRA INCENDIOS EXISTENTES:",
        "A).- Sistema Estable contra Incendios:", listOf(
        sino("tanque", "Tanque Elevado"),
        numero("tanqueL", "Reserva (litros)"),
        sino("cano", "Cañerías de Bajada"),
        texto("canoD", "Diámetro"),
        texto("pres", "Presión de Agua en el Hidrante"),
        texto("volmin", "Volumen mínimo de Reserva de Agua contra Incendios"),
        sino("cist", "Cisterna de Bombeo"),
        numero("cistL", "Reserva (litros)"),
        texto("bomT", "Tipos de Bombas y Potencia"),
        texto("bomP", ""),
        texto("vol", "Volumen de Reserva de Agua"),
        numero("gab", "Cantidad de Gabinetes Porta-Mangueras"),
        area("obsA", "Observaciones:")
    )),
    // ---------------- HOJA 2 ----------------
    Seccion(2, "Extintores", listOf(
        sino("boca", "B).- Posee Boca de Impulsión en vereda:"),
        sino("extP", "C) Extintores portátiles:"),
        sino("extR", "E).- Posee Extintores Rodantes"),
        Campo("ext", "", Tipo.EXTINTORES),
        area("obsE", "Observaciones")
    )),
    Seccion(2, "Luces", "D) Luces de Emergencias:", listOf(
        numero("lumC", "Cantidad de Luminarias Instaladas:"),
        texto("lumM", "Marca"),
        numero("lumA", "autonomía ( Hs)")
    )),
    // ---------------- HOJA 3 ----------------
    Seccion(3, "Constructivas", "- CARACTERÍSTICAS CONSTRUCTIVAS DEL LOCAL:", listOf(
        varias("par", "a.- Tipos de paredes", "Ladrillo común", "Block de cemento", "ladrillos huecos"),
        varias("esp", "b.- Espesor", "15 Cm", "45 Cm", "60 Cm", "Otros"),
        varias("piso", "C.- Tipo de Pisos", "Cemento", "Madera", "Flotante", "Otros"),
        varias("techo", "d.- Techo", "Chapas", "losa", "Otro"),
        varias("cielo", "e.- Cielorraso", "Yeso", "Telgopor", "C/ lana de Vidrio", "Durlock")
    )),
    Seccion(3, "Eléctrica", "PROTECCIÓN ELECTRICA:", listOf(
        una("inst", "1).- Tipo de Instalación Eléctrica:", "Embutida", "Aérea", "Mixta"),
        Campo("_tab", "2) Tablero Eléctrico.", Tipo.SUBTITULO),
        sino("dif", "- Interruptor Diferencial"),
        sino("term", "- Llaves Térmicas"),
        sino("tsen", "- Señalización"),
        sino("tcol", "- Colores de seguridad"),
        sino("ttapa", "- Tapa interior/ exterior"),
        sino("tierra", "- Descarga a tierra"),
        area("obsP", "OBSERVACIONES:")
    )),
    Seccion(3, "Ventilación", "- VENTILACIÓN:", listOf(
        varias("vent", "", "Natural", "Forzada"),
        varias("ventF", "- Forzada", "Extractores a motor", "Extractores Eólicos"),
        varias("clim", "- Climatización", "Ventiladores Industriales", "Aire acondicionado Central",
            "Ventiladores de Techo", "Ventiladores de Pie")
    )),
    Seccion(3, "Interiores", "ELEMENTOS INTERIORES", listOf(
        varias("sillas", "Sillas/ Mesas", "Plásticas", "Metálicas", "Madera"),
        varias("sillon", "Sillones:", "Goma espuma", "Metálicos", "Madera")
    )),
    Seccion(3, "Áreas seguras", "AREAS SEGURAS:", listOf(
        sino("areas", "- Interiores/ Exteriores:"),
        area("obsF", "Observaciones Finales:")
    )),
    // ---------------- HOJA 4 ----------------
    Seccion(4, "Ingresos", listOf(
        sino("iIng", "- Ingreso/ Salidas de Emergencias"),
        sino("iBan", "- Baños"),
        sino("iCor", "- Corredores y Pasillos:"),
        sino("iNiv", "- En Lugares de cambio brusco de Nivel, de Dirección de recorrido"),
        sino("iEsc", "- En tramos y descanso de escaleras:"),
        sino("iFun", "- La iluminación de Emergencia funciona correctamente:"),
        sino("iGen", "- El Local cuenta con Grupo Electrógeno:"),
        area("obsI", "Observaciones")
    )),
    Seccion(4, "Salidas", "E.- Salida de Emergencias:", listOf(
        sino("sAncho", "- Cumplen con el ancho mínimo permitido"),
        sino("sCant", "- Cumplen con la cantidad necesaria en base al factor ocupación"),
        sino("sAper", "- Posee Sistema de apertura en sentido de la evacuación"),
        varias("sTipo", "- De que tipo son:", "Metálica", "Madera", "Blindex")
    )),
    Seccion(4, "Señalización", "F.- Señalización:", listOf(
        sino("senS", "- Posee Señalización de medios de salida Conforme normativa vigente"),
        varias("cart", "- Tipos de Cartelería:", "Retro-reflectivos", "Fluor", "Comunes", "Otros"),
        sino("senN", "- Posee señalización en cambios de niveles de piso. Descanso de escaleras, partes salientes.")
    )),
    Seccion(4, "Alarma", "G.- Sistema de Alarma:", listOf(
        sino("alarma", "- Posee:"),
        area("alTipo", "Tipo y Estado")
    )),
    Seccion(4, "Rol y capacitación", listOf(
        sino("rol", "H.- Cuenta el Local con Rol de Incendio y Evacuación:"),
        sino("cap", "I.- Cuenta el personal con capacitación en el uso de materiales contra incendio:")
    ))
)


const COLUMNAS_EXTINTOR = [["obl","N de Oblea"],["tipo","Tipo"],["carga","Carga kg"],["vto","F. Vto."],["rec","Recargador"],["ubic","Ubicación"]];
const CAMPOS = Object.fromEntries(SECCIONES.flatMap(s => s.campos).map(c => [c.id, c]));
const CAMPOS_SINO = SECCIONES.flatMap(s => s.campos).filter(c => c.tipo === Tipo.SINO).map(c => c.id);
const FORMATO_INSP = "DII-inspecciones";

// ---------------------------------------------------------------------
//  Datos: cada inspección se guarda aparte (como un archivo por inspección)
// ---------------------------------------------------------------------
const CLAVE_INSP = id => "dii-insp-" + id;
function ahoraLocal(){ const d = new Date(); return `${d.getFullYear()}-${dos(d.getMonth()+1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}`; }
function fechaParaMostrar(s){
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s || "");
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : (s || "");
}
function nuevoId(){ return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }
function inspNueva(id){ const t = Date.now(); return {id: id || nuevoId(), creado:t, actualizado:t, valores:{fecha: ahoraLocal()}, multiples:{}, extintores:[]}; }
function inspNormal(o){
  return {id:String(o.id), creado:Number(o.creado)||0, actualizado:Number(o.actualizado)||0,
          valores: Object.fromEntries(Object.entries(o.valores||{}).map(([k,v]) => [k, String(v)])),
          multiples: Object.fromEntries(Object.entries(o.multiples||{}).map(([k,v]) => [k, (Array.isArray(v)?v:[]).map(String)])),
          extintores: (Array.isArray(o.extintores)?o.extintores:[]).map(f => Object.fromEntries(Object.entries(f||{}).map(([k,v]) => [k, String(v)])))};
}
function inspCargar(id){ try { const t = localStorage.getItem(CLAVE_INSP(id)); return t ? inspNormal(JSON.parse(t)) : null; } catch(e){ return null; } }
function inspGuardar(i){
  try { localStorage.setItem(CLAVE_INSP(i.id), JSON.stringify(i)); return true; }
  catch(e){ aviso("No se pudo guardar", "El celu no dejó guardar. Exportá las inspecciones como copia de seguridad."); return false; }
}
function inspTodas(){
  const out = [];
  for (let k = 0; k < localStorage.length; k++) {
    const key = localStorage.key(k);
    if (key && key.startsWith("dii-insp-")) { const i = inspCargar(key.slice(9)); if (i) out.push(i); }
  }
  const orden = i => i.valores.fecha || String(i.creado);
  return out.sort((a,b) => orden(b).localeCompare(orden(a)));
}
const inspLocal = i => (i.valores.local || "").trim();
const inspDir = i => (i.valores.dir || "").trim();
const enNo = i => CAMPOS_SINO.filter(id => i.valores[id] === "NO").length;
// Para comparar sin importar mayúsculas, tildes ni espacios de más
const normalizar = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");

// ---------------------------------------------------------------------
//  Historial
// ---------------------------------------------------------------------
let inspBusqueda = "", inspAbierta = null, inspHoja = 1, inspEsNueva = false, inspCambiada = false;

ACC.irInsp = () => ir("inspHist");

function gruposInsp(){
  const q = normalizar(inspBusqueda), mapa = new Map();
  for (const i of inspTodas()) {
    const k = normalizar(inspLocal(i)) + "|" + normalizar(inspDir(i));
    if (!mapa.has(k)) mapa.set(k, []);
    mapa.get(k).push(i);
  }
  const orden = i => i.valores.fecha || String(i.creado);
  return [...mapa.values()]
    .map(items => items.sort((a,b) => orden(b).localeCompare(orden(a))))
    .sort((a,b) => orden(b[0]).localeCompare(orden(a[0])))
    .filter(items => !q || normalizar(inspLocal(items[0]) + " " + inspDir(items[0]) + " " + items.map(i => i.valores.prop || "").join(" ")).includes(q));
}

function listaInspHtml(){
  const grupos = gruposInsp(), hay = inspTodas().length > 0;
  if (!grupos.length) return `<p class="sua">${hay ? "No hay resultados para esa búsqueda." : "Todavía no hay inspecciones. Tocá + Nueva inspección para cargar la primera."}</p>`;
  return grupos.map(items => {
    const g = items[0], n = items.length;
    return `<div class="card"><i></i><div style="padding:0">
      <div style="display:flex;gap:8px;padding:14px">
        <div style="flex:1"><div style="font-size:20px;font-weight:700">${esc(inspLocal(g) || "(Sin nombre)")}</div>
        <div class="sua" style="font-size:14px">${esc(inspDir(g) || "Sin dirección")} · ${n} ${plural(n,"inspección","inspecciones")}</div></div>
        <button class="link roj" style="font-size:13px;align-self:flex-start" data-acc="inspBorrarLocal" data-ids="${items.map(i => esc(i.id)).join(",")}">Borrar local</button>
      </div>
      ${items.map(i => { const no = enNo(i); return `<div style="border-top:1px solid var(--linea);padding:14px">
        <div style="display:flex;align-items:center;gap:8px" data-acc="inspEditar" data-id="${esc(i.id)}">
          <div style="flex:1"><b>${esc(fechaParaMostrar(i.valores.fecha) || "Sin fecha")}</b>
          ${i.valores.aten ? `<div class="sua" style="font-size:13px">Atendido por ${esc(i.valores.aten)}</div>` : ""}</div>
          <span class="tag ${no ? "" : "ok"}">${no ? no + " en NO" : "Sin NO"}</span></div>
        <div class="fila" style="margin-top:10px">
          <button class="btn" data-acc="inspEditar" data-id="${esc(i.id)}">Editar</button>
          <button class="btn" data-acc="inspNuevaDesde" data-id="${esc(i.id)}">Nueva desde esta</button>
          <button class="btn" data-acc="inspPdf" data-id="${esc(i.id)}">PDF</button>
          <button class="btn roj" data-acc="inspBorrar" data-id="${esc(i.id)}">Borrar</button>
        </div></div>`; }).join("")}
    </div></div>`;
  }).join("");
}

VISTAS.inspHist = () => `<div class="pag">
  <div class="barra"><button class="link" data-acc="menu">← Menú</button><h1>Inspecciones</h1></div>
  <input id="qInsp" class="campo" placeholder="Buscar local, dirección o propietario" value="${esc(inspBusqueda)}" autocomplete="off">
  <div class="fila" style="margin-top:10px">
    <button class="btn pri" data-acc="inspNueva">+ Nueva inspección</button>
    <button class="btn" data-acc="inspPdfHist">PDF del historial</button>
    <button class="btn" data-acc="inspExportar">Exportar</button>
    <button class="btn" data-acc="inspImportar">Importar</button>
  </div>
  <div id="listaInsp">${listaInspHtml()}</div>
</div>`;

Object.assign(ACC, {
  inspNueva(){ abrirInsp(inspNueva(), true); },
  inspEditar(b){ const i = inspCargar(b.dataset.id); if (i) abrirInsp(i, false); },
  inspNuevaDesde(b){
    const base = inspCargar(b.dataset.id); if (!base) return;
    const t = Date.now(), copia = JSON.parse(JSON.stringify(base));
    copia.id = nuevoId(); copia.creado = t; copia.actualizado = t;
    copia.valores.fecha = ahoraLocal(); delete copia.valores.aten;   // todo igual menos fecha y "atendido por"
    inspGuardar(copia); abrirInsp(copia, false);
  },
  inspBorrar(b){
    const i = inspCargar(b.dataset.id); if (!i) return;
    confirmar("Borrar", `¿Borrar la inspección del ${fechaParaMostrar(i.valores.fecha)}? No se puede deshacer.`, "Borrar",
      () => { localStorage.removeItem(CLAVE_INSP(i.id)); render(); });
  },
  inspBorrarLocal(b){
    const ids = b.dataset.ids.split(",");
    confirmar("Borrar local", `¿Borrar las ${ids.length} ${plural(ids.length,"inspección","inspecciones")} de este local? No se puede deshacer.`, "Borrar",
      () => { ids.forEach(id => localStorage.removeItem(CLAVE_INSP(id))); render(); });
  },
  inspPdf(b){ const i = inspCargar(b.dataset.id); if (i) hacerPdfInsp(i); },
  inspPdfHist(){
    const vis = gruposInsp().flat();
    if (!vis.length) { aviso("PDF", "No hay inspecciones para exportar."); return; }
    try { ventanaArchivo("PDF listo", pdfHistorialInsp(vis)); } catch(e) { aviso("PDF", "No se pudo armar el PDF."); }
  },
  inspExportar(){
    const vis = gruposInsp().flat();
    if (!vis.length) { aviso("Exportar", "No hay inspecciones para exportar."); return; }
    const o = {formato: FORMATO_INSP, version: 1, exportado: Date.now(), inspecciones: vis};
    ventanaArchivo("Exportación lista", {nombre:`Inspecciones DII ${hoyISO()}.json`, blob:new Blob([JSON.stringify(o,null,2)], {type:"application/json"})});
  },
  inspImportar(){ elegirArchivo(importarInspecciones); }
});

// Mismo criterio que Android: si ya existe, se queda con la versión modificada más recientemente
function importarInspecciones(texto){
  let o;
  try { o = JSON.parse(texto); } catch(e) { aviso("Importar", "No se pudo leer el archivo. Fijate que sea una exportación de D.I.I."); return; }
  if (o.formato !== FORMATO_INSP || !Array.isArray(o.inspecciones)) { aviso("Importar", "El archivo no es una exportación de D.I.I."); return; }
  let nuevas = 0, act = 0, igual = 0;
  for (const x of o.inspecciones) {
    if (!x || !x.id) continue;
    const e = inspNormal(x), a = inspCargar(e.id);
    if (!a) { inspGuardar(e); nuevas++; }
    else if (e.actualizado > a.actualizado) { inspGuardar(e); act++; }
    else igual++;
  }
  render();
  aviso("Importar", `Nuevas: ${nuevas}\nActualizadas: ${act}\nSin cambios: ${igual}`);
}

// La búsqueda redibuja solo la lista (así no se cierra el teclado)
document.addEventListener("input", e => {
  if (vista === "inspHist" && e.target.id === "qInsp") { inspBusqueda = e.target.value; $("listaInsp").innerHTML = listaInspHtml(); }
});

// ---------------------------------------------------------------------
//  Formulario (4 hojas)
// ---------------------------------------------------------------------
function abrirInsp(i, esNueva){ extAbiertos = new Set(); inspAbierta = i; inspEsNueva = esNueva; inspCambiada = false; inspHoja = 1; ir("inspForm"); }

function marcasHtml(c){
  const elegidas = c.tipo === Tipo.VARIAS ? (inspAbierta.multiples[c.id] || []) : [inspAbierta.valores[c.id]].filter(Boolean);
  return `<div class="marcas">${c.opciones.map(op => { const on = elegidas.includes(op);
    return `<button class="mk ${on ? "on" : ""}" data-acc="marca" data-k="${c.id}" data-v="${esc(op)}"><span class="caja ${on ? "on" : ""}">${on ? "X" : ""}</span>${esc(op)}</button>`; }).join("")}</div>`;
}
// Texto corto del extintor cerrado (igual que en Android): "ABC 5 kg · vence 03/2027 · Entrada · oblea 123"
function resumenExtintor(f){
  const tipo = (f.tipo || "").trim(), carga = (f.carga || "").trim();
  const partes = [[tipo, carga ? carga + " kg" : ""].filter(Boolean).join(" "),
                  (f.vto || "").trim() ? "vence " + f.vto.trim() : "",
                  (f.ubic || "").trim(),
                  (f.obl || "").trim() ? "oblea " + f.obl.trim() : ""].filter(Boolean);
  return partes.length ? partes.join(" · ") : "sin datos";
}
// Extintores abiertos en pantalla (solo de la pantalla: no se guarda ni cambia el PDF)
let extAbiertos = new Set();
function extintoresHtml(){
  return inspAbierta.extintores.map((f, i) => { const ab = extAbiertos.has(i);
    return `<div class="ext ${ab ? "abierto" : ""}">
    <div class="extCab" data-acc="togExt" data-i="${i}"><span class="flecha">${ab ? "▾" : "▸"}</span>
      <div><b>Extintor ${i+1}</b>${ab ? "" : `<div class="sua" style="font-size:13px">${esc(resumenExtintor(f))}</div>`}</div></div>
    ${ab ? `<div class="extCuerpo">${COLUMNAS_EXTINTOR.map(([k, t]) => `<label class="et">${esc(t)}</label>
      <input class="campo" data-e="${k}" data-i="${i}" value="${esc(f[k] || "")}" ${k === "vto" ? 'placeholder="mm/aaaa"' : ""} ${k === "carga" ? 'inputmode="decimal"' : ""} autocomplete="off">`).join("")}
    <button class="link roj" data-acc="quitarExt" data-i="${i}">Quitar</button></div>` : ""}</div>`; }).join("") +
    `<button class="btn" data-acc="agregarExt">+ Agregar extintor</button>`;
}

function campoHtml(c){
  const et = c.etiqueta ? `<label class="et">${esc(c.etiqueta)}</label>` : "";
  const v = inspAbierta.valores[c.id] || "";
  switch (c.tipo) {
    case Tipo.SUBTITULO: return `<div class="sub">${esc(c.etiqueta)}</div>`;
    case Tipo.SINO: case Tipo.UNA: case Tipo.VARIAS: return et + marcasHtml(c);
    case Tipo.EXTINTORES: return `<div id="extBox">${extintoresHtml()}</div>`;
    case Tipo.AREA: return et + `<textarea class="campo area" data-k="${c.id}" rows="3">${esc(v)}</textarea>`;
    case Tipo.FECHA_HORA: return et + `<input class="campo" type="datetime-local" data-k="${c.id}" value="${esc(v)}">`;
    default: {
      const modo = c.tipo === Tipo.NUMERO ? 'inputmode="decimal"' : c.tipo === Tipo.TEL ? 'inputmode="tel"' : "";
      return et + `<input class="campo" data-k="${c.id}" value="${esc(v)}" ${modo} autocomplete="off">`;
    }
  }
}

VISTAS.inspForm = () => `<div class="pag">
  <div class="barra"><button class="link" data-acc="cerrarInsp">← Historial</button><h1></h1>
    <span class="sua" id="estadoInsp" style="font-size:13px">${inspEsNueva ? "Nueva" : "Guardado"}</span>
    <button class="link b" data-acc="pdfInspActual">PDF</button></div>
  <div class="chips">${[1,2,3,4].map(n => `<button class="chip ${n === inspHoja ? "on" : ""}" data-acc="hoja" data-n="${n}">Hoja ${n}</button>`).join("")}</div>
  ${SECCIONES.filter(s => s.hoja === inspHoja).map(s => `<div class="sec">
    ${s.titulo ? `<h2 class="tit">${esc(s.titulo)}</h2>` : ""}
    ${s.subtitulo ? `<div class="sub">${esc(s.subtitulo)}</div>` : ""}
    ${s.campos.map(c => `<div class="cmp">${campoHtml(c)}</div>`).join("")}
  </div>`).join("")}
  <div style="height:40px"></div>
</div>`;

// Cada cambio se guarda en el momento
function inspCambio(){
  inspAbierta.actualizado = Date.now(); inspCambiada = true;
  if (inspGuardar(inspAbierta)) { const e = $("estadoInsp"); if (e) e.textContent = "Guardado ✓"; }
}
document.addEventListener("input", e => {
  if (vista !== "inspForm") return;
  const t = e.target;
  if (t.dataset.k) { inspAbierta.valores[t.dataset.k] = t.value; inspCambio(); }
  else if (t.dataset.e) { inspAbierta.extintores[+t.dataset.i][t.dataset.e] = t.value; inspCambio(); }
});

Object.assign(ACC, {
  cerrarInsp(){ inspAbierta = null; ir("inspHist"); },
  hoja(b){ inspHoja = +b.dataset.n; render(); },
  marca(b){
    const c = CAMPOS[b.dataset.k], v = b.dataset.v;
    if (c.tipo === Tipo.VARIAS) {
      const a = inspAbierta.multiples[c.id] || [];
      inspAbierta.multiples[c.id] = a.includes(v) ? a.filter(x => x !== v) : [...a, v];
    } else {
      // si ya estaba marcada se desmarca; si no, queda marcada solo esta
      if (inspAbierta.valores[c.id] === v) delete inspAbierta.valores[c.id]; else inspAbierta.valores[c.id] = v;
    }
    b.closest(".marcas").outerHTML = marcasHtml(c);
    inspCambio();
  },
  agregarExt(){ extAbiertos = new Set([inspAbierta.extintores.length]); inspAbierta.extintores.push({}); $("extBox").innerHTML = extintoresHtml(); inspCambio(); },
  quitarExt(b){
    const i = +b.dataset.i;
    confirmar("Quitar", `¿Quitar el extintor ${i+1}?`, "Quitar", () => { inspAbierta.extintores.splice(i, 1);
      extAbiertos = new Set([...extAbiertos].filter(x => x !== i).map(x => x > i ? x - 1 : x)); $("extBox").innerHTML = extintoresHtml(); inspCambio(); });
  },
  togExt(b){ const i = +b.dataset.i; extAbiertos.has(i) ? extAbiertos.delete(i) : extAbiertos.add(i); $("extBox").innerHTML = extintoresHtml(); },
  pdfInspActual(){ hacerPdfInsp(inspAbierta); }
});

// ---------------------------------------------------------------------
//  PDF (mismo dibujo que en Android): 4 páginas, una por hoja del papel
// ---------------------------------------------------------------------
function hacerPdfInsp(i){
  try { ventanaArchivo("PDF listo", pdfInspeccion(i)); } catch(e) { aviso("PDF", "No se pudo armar el PDF."); }
}
function fechaHoraAhora(){ const d = new Date(); return `${dos(d.getDate())}/${dos(d.getMonth()+1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`; }

function nuevoPdf(){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:"pt", format:"a4"});
  const P = {doc, X:42, W:511, LIMITE:800, y:50};
  P.fuente = (tam, negrita, color) => { doc.setFont("helvetica", negrita ? "bold" : "normal"); doc.setFontSize(tam); doc.setTextColor(...(color || [0,0,0])); };
  P.necesita = alto => { if (P.y + alto > P.LIMITE) { doc.addPage(); P.y = 50; } };
  P.renglones = (t, ancho) => { const r = doc.splitTextToSize(String(t), ancho); return r.length ? r : [""]; };
  return P;
}
function encabezadoPdf(P, titulo, sub){
  const d = P.doc;
  P.fuente(9, true);
  d.text(["MINISTERIO DE", "SEGURIDAD CIUDADANA"], 128, 34, {align:"center", lineHeightFactor:1.2});
  d.text(["POLICIA DE LA PROVINCIA", "DE TUCUMAN"], 468, 34, {align:"center", lineHeightFactor:1.2});
  P.fuente(13, true); d.text("DIRECCIÓN GENERAL DE BOMBEROS", 297, 68, {align:"center"});
  P.fuente(9.5); d.text(titulo, 297, 85, {align:"center"});
  P.fuente(8.5, false, [68,68,68]); d.text(sub, 297, 99, {align:"center"});
  d.setDrawColor(0); d.setLineWidth(1.4); d.line(P.X, 108, P.X + P.W, 108);
}
function piePdf(P){
  const d = P.doc, n = d.getNumberOfPages();
  for (let k = 1; k <= n; k++) { d.setPage(k); P.fuente(8, false, [128,128,128]); d.text(`Página ${k} de ${n}`, P.X + P.W, 815, {align:"right"}); }
}
const conDosPuntos = l => l.trim().endsWith(":") ? l.trim() : l.trim() + ":";

function pdfInspeccion(i){
  const P = nuevoPdf(), d = P.doc, X = P.X, W = P.W;
  encabezadoPdf(P, "CONSTANCIA DE VERIFICACIÓN DE INSTALACIONES Y MEDIDAS DE SEGURIDAD", `Generado el ${fechaHoraAhora()}`);
  P.y = 124;
  let hojaActual = 1;
  for (const s of SECCIONES) {
    if (s.hoja !== hojaActual) { hojaActual = s.hoja; d.addPage(); P.y = 50; }   // cada hoja del papel en una página nueva
    if (s.titulo) {
      P.necesita(40); d.setFillColor(230,230,230); d.rect(X, P.y - 13, W, 18, "F");
      P.fuente(10.5, true); d.text(s.titulo, X + 6, P.y); P.y += 19;
    }
    if (s.subtitulo) { P.necesita(20); P.fuente(9, true); d.text(s.subtitulo, X, P.y); P.y += 14; }
    for (const c of s.campos) {
      const l = c.etiqueta;
      if (c.tipo === Tipo.SUBTITULO) { P.necesita(20); P.fuente(9, true); d.text(l, X, P.y); P.y += 14; continue; }
      if (c.tipo === Tipo.EXTINTORES) {
        const anchos = [68,74,51,62,131,125];
        P.necesita(36); P.fuente(8.5, true); d.setLineWidth(0.8); d.setDrawColor(0);
        let cx = X;
        COLUMNAS_EXTINTOR.forEach(([,t], k) => { d.rect(cx, P.y - 11, anchos[k], 17); d.text(t, cx + 4, P.y); cx += anchos[k]; });
        P.y += 17; P.fuente(8.5);
        const filas = i.extintores.length ? i.extintores : [{}];
        for (const f of filas) {
          const celdas = COLUMNAS_EXTINTOR.map(([id], k) => {
            let v = f[id] || "";
            if (id === "vto" && /^\d{4}-\d{2}$/.test(v)) v = v.split("-").reverse().join("/");
            return P.renglones(v, anchos[k] - 8);
          });
          const alto = Math.max(...celdas.map(c2 => c2.length)) * 11 + 6;
          P.necesita(alto); cx = X;
          celdas.forEach((ls, k) => { d.rect(cx, P.y - 11, anchos[k], alto); ls.forEach((t, n) => d.text(t, cx + 4, P.y + n * 11)); cx += anchos[k]; });
          P.y += alto;
        }
        P.y += 8; continue;
      }
      if (c.tipo === Tipo.SINO || c.tipo === Tipo.UNA || c.tipo === Tipo.VARIAS) {
        const marcadas = c.tipo === Tipo.VARIAS ? (i.multiples[c.id] || []) : [i.valores[c.id]].filter(Boolean);
        P.fuente(9);
        const lineas = l ? P.renglones(l, 265) : [""];
        let cx = X + 283, filasOp = 1;
        c.opciones.forEach(op => { const w = d.getTextWidth(op) + 28; if (cx + w > X + W) { cx = X + 283; filasOp++; } cx += w; });
        const alto = Math.max(lineas.length * 11.5, filasOp * 15);
        P.necesita(alto + 3);
        lineas.forEach((t, n) => d.text(t, X, P.y + n * 11.5));
        cx = X + 283; let ly = P.y;
        c.opciones.forEach(op => {
          const w = d.getTextWidth(op) + 28;
          if (cx + w > X + W) { cx = X + 283; ly += 15; }
          d.setLineWidth(0.8); d.rect(cx, ly - 9.5, 11, 11);
          if (marcadas.includes(op)) { d.setLineWidth(1.6); d.line(cx + 1.5, ly - 8, cx + 9.5, ly); d.line(cx + 9.5, ly - 8, cx + 1.5, ly); }
          d.text(op, cx + 15, ly); cx += w;
        });
        P.y += alto + 3; continue;
      }
      if (c.tipo === Tipo.AREA) {
        P.necesita(28); P.fuente(9, true); d.text(conDosPuntos(l), X, P.y); P.y += 12; P.fuente(9);
        for (const t of P.renglones((i.valores[c.id] || "").trim() || "-", W)) { P.necesita(12); d.text(t, X, P.y); P.y += 11.5; }
        P.y += 4; continue;
      }
      let valor = i.valores[c.id] || "";
      if (c.tipo === Tipo.FECHA_HORA) valor = fechaParaMostrar(valor);
      const et = l ? conDosPuntos(l) + " " : "";
      P.fuente(9, true); const wEt = et ? d.getTextWidth(et.trim()) + 4 : 0;
      P.fuente(9); const lineas = P.renglones(valor.trim() || "-", Math.max(110, W - wEt));
      P.necesita(lineas.length * 11.5 + 3);
      if (et) { P.fuente(9, true); d.text(et, X, P.y); }
      P.fuente(9); lineas.forEach((t, n) => d.text(t, X + wEt, P.y + n * 11.5));
      P.y += lineas.length * 11.5 + 3;
    }
    P.y += 7;
  }
  // Lugar para las firmas
  P.necesita(80); P.y += 40;
  d.setLineWidth(0.8); d.line(X + 28, P.y, X + 212, P.y); d.line(X + 298, P.y, X + 482, P.y);
  P.fuente(8.5); d.text("Firma del inspector", X + 120, P.y + 12, {align:"center"}); d.text("Firma del responsable del local", X + 390, P.y + 12, {align:"center"});
  piePdf(P);
  return {nombre: nombreSeguro(`Inspeccion ${inspLocal(i) || "sin nombre"} ${(i.valores.fecha || "").slice(0,10)}`) + ".pdf", blob: d.output("blob")};
}

function pdfHistorialInsp(lista){
  const P = nuevoPdf(), d = P.doc, X = P.X, W = P.W;
  lista = [...lista].sort((a,b) => (normalizar(inspLocal(a)) + normalizar(inspDir(a))).localeCompare(normalizar(inspLocal(b)) + normalizar(inspDir(b))) ||
                                   (b.valores.fecha || "").localeCompare(a.valores.fecha || ""));
  encabezadoPdf(P, "HISTORIAL DE INSPECCIONES", `${lista.length} ${plural(lista.length,"inspección","inspecciones")} · generado el ${fechaHoraAhora()}`);
  const anchos = [125,147,85,108,46], titulos = ["Local","Dirección","Fecha","Atendido por","En NO"];
  P.y = 124;
  const cabecera = () => { d.setFillColor(230,230,230); d.rect(X, P.y - 13, W, 18, "F"); P.fuente(9, true); let cx = X; titulos.forEach((t,k) => { d.text(t, cx + 4, P.y); cx += anchos[k]; }); P.y += 20; P.fuente(9); };
  cabecera();
  for (const i of lista) {
    const celdas = [inspLocal(i) || "(Sin nombre)", inspDir(i), fechaParaMostrar(i.valores.fecha), i.valores.aten || "", String(enNo(i))].map((t,k) => P.renglones(t, anchos[k] - 8));
    const alto = Math.max(...celdas.map(c => c.length)) * 12 + 6;
    if (P.y + alto > P.LIMITE) { d.addPage(); P.y = 50; cabecera(); }
    let cx = X; celdas.forEach((ls,k) => { ls.forEach((t,n) => d.text(t, cx + 4, P.y + n * 12)); cx += anchos[k]; });
    d.setDrawColor(200); d.setLineWidth(0.5); d.line(X, P.y + alto - 9, X + W, P.y + alto - 9); d.setDrawColor(0);
    P.y += alto;
  }
  piePdf(P);
  return {nombre: `Historial inspecciones ${hoyISO()}.pdf`, blob: d.output("blob")};
}
