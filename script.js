const preguntas = [
  // cada pregunta tiene: nivel, texto, opciones[], correcta (índice), pista, objeto (opcional)
  { nivel:1, texto: '¿Qué indica la aguja de una brújula?', opciones: ['Sur','Este','Norte','Oeste'], correcta:2, pista:'Piensa en magnetismo.'},
  { nivel:1, texto: '¿Qué beberías si estás deshidratado y tienes filtro?', opciones: ['Agua filtrada','Orina','Aceite','Jugo enlatado'], correcta:0, pista:'Siempre limpia y filtrada.'},
  { nivel:2, texto: '¿Qué planta te ayuda con quemaduras leves?', opciones: ['Aloe vera','Musgo','Caña','Cactus del desierto'], correcta:0, pista:'Suele estar en macetas también.', objeto: 'hoja de aloe'},
  { nivel:2, texto: 'Si te pierdes, ¿qué conviene hacer primero?', opciones: ['Correr sin rumbo','Buscar punto elevado','Dormir en el suelo','Seguir sin plan'], correcta:1, pista:'Elevarse ayuda a ver alrededor.'},
  { nivel:3, texto: '¿Cuál es la forma más segura de purificar agua?','opciones': ['Hervirla','Colarla con un pañuelo','Beber directo','Mezclar con arena'], correcta:0, pista:'El calor mata microbios.'},
  { nivel:3, texto: '¿Qué recurso natural puede guiarte de noche?', opciones: ['Estrellas','Flores','Piedras','Hojas'], correcta:0, pista:'Busca la Polar si estás en el norte.'},
  { nivel:4, texto: '¿Qué debes hacer si ves humo a lo lejos?', opciones: ['Acercarte sin precaución','Reportarlo y mantener distancia','Encender fuego cerca','Ignorarlo'], correcta:1, pista:'Señala presencia de humanos o peligro.'},
  { nivel:5, texto: 'Pista final: para encontrar la salida, ¿qué necesitas combinar?', opciones: ['Valor y suerte','Observación y objetos','Dormir mucho','Perder tiempo'], correcta:1, pista:'Usa lo que recogiste y observa el mapa.'}
];

// -------------------- Estado --------------------
let indice = 0;
let vidas = 5;
let puntos = 0;
let pistas = 3;
let nombre = '';
let inventario = []; // lista de strings
let sonidoOn = true;

// -------------------- Elementos DOM --------------------
const pantallaPortada = document.getElementById('pantallaPortada');
const pantallaJuego = document.getElementById('pantallaJuego');
const pantallaFinal = document.getElementById('pantallaFinal');
const btnIniciar = document.getElementById('btnIniciar');
const jugadorNombreSpan = document.getElementById('jugadorNombre');
const preguntaText = document.getElementById('preguntaText');
const opcionesCont = document.getElementById('opcionesCont');
const vidasTexto = document.getElementById('vidasTexto');
const puntosTexto = document.getElementById('puntosTexto');
const contadorPistas = document.getElementById('contadorPistas');
const nivelText = document.getElementById('nivelText');
const progressBar = document.getElementById('progressBar');
const sideProgress = document.getElementById('sideProgress');
const btnPista = document.getElementById('btnPista');
const btnRendirse = document.getElementById('btnRendirse');
const btnReintentar = document.getElementById('btnReintentar');
const mensajeFinal = document.getElementById('mensajeFinal');
const puntosFinal = document.getElementById('puntosFinal');
const salioTexto = document.getElementById('salioTexto');
const inventarioElem = document.getElementById('inventario');
const listaRecordsMini = document.getElementById('listaRecordsMini');
const modalRecords = document.getElementById('modalRecords');
const btnVerRecords = document.getElementById('btnVerRecords');
const listaRecords = document.getElementById('listaRecords');
const cerrarRecords = document.getElementById('cerrarRecords');
const recordText = document.getElementById('recordText');
const btnTutorial = document.getElementById('btnTutorial');
const btnUsarItem = document.getElementById('btnUsarItem');
const btnInventarioToggle = document.getElementById('btnInventarioToggle');
const confettiArea = document.getElementById('confettiArea');
const muteBtn = document.getElementById('muteBtn');

// Audios
const audioFondo = document.getElementById('audioFondo');
const audioOk = document.getElementById('audioOk');
const audioFail = document.getElementById('audioFail');
const audioPick = document.getElementById('audioPick');
const audioWin = document.getElementById('audioWin');

// -------------------- LocalStorage Records --------------------
function cargarRecords(){
  const raw = localStorage.getItem('recordsBosque');
  return raw ? JSON.parse(raw) : [];
}
function guardarRecord(n, pts){
  const arr = cargarRecords();
  arr.push({nombre:n,puntos:pts,fecha:new Date().toISOString()});
  arr.sort((a,b)=> b.puntos - a.puntos);
  localStorage.setItem('recordsBosque', JSON.stringify(arr.slice(0,10)));
  actualizarPanelRecord();
}
function actualizarPanelRecord(){
  const arr = cargarRecords();
  recordText.textContent = arr.length? arr[0].puntos : '--';
  listaRecordsMini.innerHTML = '';
  arr.slice(0,5).forEach(r=>{
    const li = document.createElement('li'); li.textContent = `${r.nombre} — ${r.puntos} pts`; listaRecordsMini.appendChild(li);
  });
}
actualizarPanelRecord();

// -------------------- Iniciar juego --------------------
btnIniciar.addEventListener('click', ()=> {
  nombre = document.getElementById('nombreJugador').value.trim() || 'Jugador';
  jugadorNombreSpan.textContent = nombre;
  pantallaPortada.classList.add('hidden');
  pantallaJuego.classList.remove('hidden');
  indice = 0; vidas = 5; puntos = 0; pistas = 3; inventario = [];
  actualizarMarcadores(); mostrarPregunta();
  playSound(audioFondo, 0.25);
});

// Tutorial
btnTutorial.addEventListener('click', ()=> {
  alert('Cómo jugar:\n\n- Responde preguntas relacionadas con supervivencia.\n- Usa Pista (-5 pts) si estás atascado.\n- Recolecta objetos especiales al responder ciertas preguntas.\n- Usa objetos desde el inventario para resolver situaciones.\n- Completa todas las preguntas con vidas para salir del bosque. ¡Suerte!');
});

// -------------------- Mostrar pregunta --------------------
function mostrarPregunta(){
  if(indice >= preguntas.length || vidas <= 0){ terminar(); return; }
  const p = preguntas[indice];
  nivelText.textContent = `Nivel ${p.nivel}`;
  preguntaText.textContent = p.texto;
  opcionesCont.innerHTML = '';
  p.opciones.forEach((op, i)=>{
    const btn = document.createElement('button');
    btn.className = 'w-full text-left p-3 rounded bg-emerald-600/80 hover:bg-emerald-700 btn';
    btn.textContent = op;
    btn.onclick = ()=> responder(i, btn);
    opcionesCont.appendChild(btn);
  });
  actualizarMarcadores();
}

// -------------------- Responder --------------------
function responder(i, btn){
  const p = preguntas[indice];
  // deshabilitar botones
  Array.from(opcionesCont.children).forEach(b=> b.disabled = true);
  if(i === p.correcta){
    // premio: puntos y posibilidad de objeto
    const ganancia = 25 + (p.nivel * 5);
    puntos += ganancia;
    btn.classList.remove('bg-emerald-600/80'); btn.classList.add('bg-green-700');
    playSound(audioOk);
    // si la pregunta tiene objeto, lo recoges
    if(p.objeto){
      inventario.push(p.objeto);
      mostrarInventario();
      playSound(audioPick);
      mostrarToast(`Has recogido: ${p.objeto}`);
    }
  } else {
    vidas -= 1;
    btn.classList.remove('bg-emerald-600/80'); btn.classList.add('bg-red-700');
    // mostrar correcta
    const correctBtn = opcionesCont.children[p.correcta];
    if(correctBtn) correctBtn.classList.add('bg-green-700');
    playSound(audioFail);
    mostrarToast('Respuesta incorrecta. Pierdes 1 vida.');
  }
  actualizarMarcadores();
  setTimeout(()=> { indice++; mostrarPregunta(); }, 900);
}

// -------------------- Pistas (restan puntos) --------------------
btnPista.addEventListener('click', ()=>{
  if(pistas <= 0){ alert('No te quedan pistas.'); return; }
  pistas--; puntos = Math.max(0, puntos - 5); // restar puntos por pista
  const p = preguntas[indice];
  actualizarMarcadores();
  // Pista enriquecida: muestra pista y sugerencia de objeto a usar
  alert('Pista:\n' + (p.pista || 'Sin pista disponible'));
});

// -------------------- Inventario --------------------
function mostrarInventario(){
  inventarioElem.innerHTML = '';
  if(inventario.length === 0){
    inventarioElem.innerHTML = '<div class="text-xs opacity-70">Inventario vacío</div>';
    return;
  }
  inventario.forEach((it, idx)=>{
    const div = document.createElement('div');
    div.className = 'inv-item';
    div.innerHTML = `<span class="text-sm">${it}</span> <button data-idx="${idx}" class="ml-auto px-2 py-1 rounded bg-slate-700/40 text-xs usar">Usar</button>`;
    inventarioElem.appendChild(div);
  });
  // añadir listeners de 'usar'
  document.querySelectorAll('.usar').forEach(b=> b.addEventListener('click', (e)=>{
    const id = Number(e.currentTarget.dataset.idx);
    usarItem(id);
  }));
}

btnInventarioToggle.addEventListener('click', ()=> {
  // solo despliega/oculta visualmente, inventario siempre visible en sidebar
  inventarioElem.parentElement.classList.toggle('hidden');
});

// Usar item desde el botón lateral
btnUsarItem.addEventListener('click', ()=> {
  if(inventario.length === 0) { alert('No tienes objetos para usar.'); return; }
  // si tienes objetos muestra prompt simple
  const elegido = prompt('Escribe el nombre del objeto a usar (como aparece en inventario):\n' + inventario.join(', '));
  if(!elegido) return;
  const idx = inventario.findIndex(x => x.toLowerCase() === elegido.toLowerCase());
  if(idx >= 0) usarItem(idx); else alert('No tienes ese objeto.');
});

function usarItem(idx){
  const item = inventario[idx];
  // lógico: usar ciertos objetos puede dar ventaja en preguntas finales
  mostrarToast(`Has usado: ${item}`);
  // ejemplo: si usas 'hoja de aloe' recuperas 1 vida
  if(item.toLowerCase().includes('aloe')){
    vidas = Math.min(5, vidas + 1);
    mostrarToast('Has sanado. +1 vida');
  } else if(item.toLowerCase().includes('linterna')){
    puntos += 10;
    mostrarToast('+10 pts por usar la linterna');
  } else {
    puntos += 5;
  }
  // remover item usado
  inventario.splice(idx,1);
  mostrarInventario();
  actualizarMarcadores();
  playSound(audioPick);
}

// -------------------- Marcadores y progreso --------------------
function actualizarMarcadores(){
  vidasTexto.textContent = vidas;
  puntosTexto.textContent = puntos;
  contadorPistas.textContent = pistas;
  const porcentaje = Math.min(100, Math.round((indice / preguntas.length) * 100));
  progressBar.style.width = porcentaje + '%';
  sideProgress.style.width = porcentaje + '%';
}

// -------------------- Finalizar --------------------
btnRendirse.addEventListener('click', ()=> {
  if(confirm('¿Rindes la aventura? Perderás el progreso.')) terminar(true);
});

function terminar(rendirse=false){
  pantallaJuego.classList.add('hidden');
  pantallaFinal.classList.remove('hidden');
  puntosFinal.textContent = puntos;
  const logro = (vidas>0 && indice >= preguntas.length) && !rendirse;
  if(logro){
    mensajeFinal.textContent = `¡Lograste salir del bosque, ${nombre}!`;
    salioTexto.textContent = 'Tus decisiones e items te llevaron a la salida.';
    playSound(audioWin);
    lanzarConfetti();
  } else {
    mensajeFinal.textContent = 'No lograste salir esta vez...';
    salioTexto.textContent = rendirse ? 'Te rendiste en la aventura.' : 'Perdiste todas tus vidas. Inténtalo de nuevo.';
  }
  if(puntos > 0) guardarRecord(nombre, puntos);
}

// -------------------- Reiniciar --------------------
btnReintentar.addEventListener('click', ()=> location.reload());

// -------------------- Modal Records --------------------
btnVerRecords.addEventListener('click', ()=>{
  modalRecords.classList.remove('hidden');
  listaRecords.innerHTML = '';
  const arr = cargarRecords();
  if(arr.length === 0) listaRecords.innerHTML = '<li>Ninguno aún</li>';
  arr.forEach(r=>{
    const li = document.createElement('li'); li.textContent = `${r.nombre} — ${r.puntos} pts`; listaRecords.appendChild(li);
  });
});
cerrarRecords.addEventListener('click', ()=> modalRecords.classList.add('hidden'));

// -------------------- Confetti --------------------
function lanzarConfetti(){
  confettiArea.innerHTML = '';
  const pieces = 36;
  for(let i=0;i<pieces;i++){
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = (Math.random()*100)+'%';
    el.style.top = (Math.random()*10)+'%';
    el.style.background = `hsl(${Math.random()*360} 80% 60%)`;
    confettiArea.appendChild(el);
    const fall = el.animate([
      { transform: `translateY(0) rotate(${Math.random()*360}deg)`, opacity:1 },
      { transform: `translateY(260px) rotate(${Math.random()*720}deg)`, opacity:0 }
    ], { duration: 1500 + Math.random()*1200, easing:'cubic-bezier(.2,.8,.2,1)'});
    fall.onfinish = ()=> el.remove();
  }
}

// -------------------- Utilidades: sonidos, toasts --------------------
function playSound(audio, vol=1.0){
  if(!sonidoOn) return;
  try{ audio.volume = vol; audio.currentTime = 0; audio.play(); }catch(e){}
}

// Toast simple (temporal)
function mostrarToast(txt){
  const el = document.createElement('div');
  el.textContent = txt;
  el.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded';
  document.body.appendChild(el);
  setTimeout(()=> el.classList.add('opacity-0'), 1500);
  setTimeout(()=> el.remove(), 2000);
}

// -------------------- Botón mute --------------------
muteBtn.addEventListener('click', ()=>{
  sonidoOn = !sonidoOn;
  muteBtn.textContent = sonidoOn ? '🔊' : '🔇';
  if(!sonidoOn) { try{ audioFondo.pause(); }catch(e){} } else { try{ audioFondo.play(); }catch(e){} }
});

// -------------------- Compartir resultado --------------------
document.getElementById('btnCompartir').addEventListener('click', ()=>{
  const texto = `${nombre} obtuvo ${puntos} pts en Salir del Bosque. ¿Puedes superarlo?`;
  if(navigator.share) navigator.share({title:'Mi resultado', text:texto}).catch(()=>{});
  else prompt('Copia tu resultado:', texto);
});

// -------------------- Inicialización visual --------------------
mostrarInventario();
actualizarMarcadores();
