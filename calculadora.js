"use strict";
// =====================================================================
//  Mini app CALCULADORA DE FECHAS (igual a Calculadora_6_meses.html)
// =====================================================================

const fmtLargo = new Intl.DateTimeFormat("es-AR", {weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:"UTC"});
const fmtCorto = new Intl.DateTimeFormat("es-AR", {day:"2-digit", month:"2-digit", year:"numeric", timeZone:"UTC"});
let calcMeses = 6;

// Suma meses respetando fin de mes (31/08 + 6 = 28/02)
function sumarMeses(y, m, d, n){
  const t = m + n;
  const ny = y + Math.floor(t / 12), nm = ((t % 12) + 12) % 12;
  const ult = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return {fecha: new Date(Date.UTC(ny, nm, Math.min(d, ult))), ajustado: d > ult};
}

ACC.irCalc = () => ir("calc");
ACC.calcMeses = b => { calcMeses = +b.dataset.m; calcular(); };

VISTAS.calc = () => `<main class="calc">
  <button class="calc-volver" data-acc="menu">← Menú</button>
  <h1>¿Qué fecha cae en 6 meses?</h1>
  <label for="calcFecha">Fecha de inicio</label>
  <input type="date" id="calcFecha">
  <div class="row" role="group" aria-label="Cantidad de meses">
    <button data-acc="calcMeses" data-m="3">3 meses</button>
    <button data-acc="calcMeses" data-m="6">6 meses</button>
    <button data-acc="calcMeses" data-m="12">12 meses</button>
  </div>
  <section class="res" aria-live="polite">
    <div class="k" id="cLbl">Fecha final</div>
    <div class="big" id="cFin">—</div>
    <div class="track"><i id="cBar"></i></div>
    <div class="ends"><span id="cIni"></span><span id="cFin2"></span></div>
    <div class="stats">
      <div><b id="cDias">—</b><span>días</span></div>
      <div><b id="cSem">—</b><span>semanas</span></div>
      <div><b id="cInc">—</b><span>días contando ambos</span></div>
    </div>
    <p class="note" id="cNota" hidden></p>
  </section>
</main>`;

// Después de dibujar: recupera la última fecha y meses usados (igual que la página)
DESPUES.calc = () => {
  let guardado = null;
  try { guardado = JSON.parse(localStorage.getItem("seis-meses")); } catch(e){}
  $("calcFecha").value = (guardado && guardado.v) || hoyISO();
  if (guardado && [3,6,12].includes(guardado.meses)) calcMeses = guardado.meses;
  calcular();
};
document.addEventListener("input", e => { if (vista === "calc" && e.target.id === "calcFecha") calcular(); });

function calcular(){
  const v = $("calcFecha").value;
  try { localStorage.setItem("seis-meses", JSON.stringify({v, meses: calcMeses})); } catch(e){}
  document.querySelectorAll(".calc .row button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.m === calcMeses)));
  $("cLbl").textContent = "Fecha final (+" + calcMeses + " meses)";
  if (!v) { $("cFin").textContent = "Elegí una fecha"; $("cFin").className = "big empty"; return; }
  $("cFin").className = "big";
  const [y, m, d] = v.split("-").map(Number);
  const ini = new Date(Date.UTC(y, m - 1, d));
  const {fecha, ajustado} = sumarMeses(y, m - 1, d, calcMeses);
  const dias = Math.round((fecha - ini) / 86400000);
  $("cFin").textContent = fmtLargo.format(fecha);
  $("cIni").textContent = fmtCorto.format(ini);
  $("cFin2").textContent = fmtCorto.format(fecha);
  $("cDias").textContent = dias;
  $("cSem").textContent = Math.floor(dias / 7) + (dias % 7 ? " y " + dias % 7 + " d" : "");
  $("cInc").textContent = dias + 1;
  const n = $("cNota");
  n.hidden = !ajustado;
  if (ajustado) n.textContent = "Ese mes no tiene día " + d + ", así que se toma el último día del mes.";
  const bar = $("cBar");
  bar.style.transform = "scaleX(0)";
  requestAnimationFrame(() => requestAnimationFrame(() => bar.style.transform = "scaleX(1)"));
}
