document.documentElement.classList.add('js');

const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Constelación de fondo que reacciona al ratón
const lienzo = document.getElementById('cielo');
const ctx = lienzo.getContext('2d');
const raton = { x: -999, y: -999 };
let puntos = [];
let fotograma = 0;
let canvasActivo = false;
let ultimoDibujo = 0;

function preparar() {
  lienzo.width = innerWidth;
  lienzo.height = innerHeight;
  const total = Math.min(60, Math.floor(innerWidth / 20));
  puntos = Array.from({ length: total }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
  }));
}

function linea(a, b, alcance) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const d2 = dx * dx + dy * dy;
  if (d2 > alcance * alcance) return;
  const d = Math.sqrt(d2);
  ctx.strokeStyle = `rgba(166, 120, 255, ${(1 - d / alcance) * 0.5})`;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

// Limita el dibujo a unos 30 fotogramas por segundo.
function animar(ahora) {
  if (!canvasActivo) return;
  if (ahora - ultimoDibujo >= 32) { ultimoDibujo = ahora; dibujar(true); }
  fotograma = requestAnimationFrame(animar);
}

function dibujar(avanzar = false) {
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  ctx.fillStyle = 'rgba(200, 170, 255, .7)';
  puntos.forEach((p, i) => {
    if (avanzar) {
      p.x += p.vx * 2;
      p.y += p.vy * 2;
      if (p.x < 0 || p.x > lienzo.width) p.vx *= -1;
      if (p.y < 0 || p.y > lienzo.height) p.vy *= -1;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
    ctx.fill();
    for (let j = i + 1; j < puntos.length; j++) linea(p, puntos[j], 120);
    if (raton.x !== -999) linea(p, raton, 180);
  });
}

preparar();
function actualizarCanvas() {
  const debeAnimar = !sinMovimiento && !document.hidden;
  if (debeAnimar && !canvasActivo) { canvasActivo = true; dibujar(); fotograma = requestAnimationFrame(animar); }
  else if (!debeAnimar && canvasActivo) { canvasActivo = false; cancelAnimationFrame(fotograma); fotograma = 0; }
  if (!debeAnimar) dibujar();
}
actualizarCanvas();
addEventListener('resize', () => {
  preparar();
  if (!canvasActivo) dibujar();
});
addEventListener('pointermove', (e) => { raton.x = e.clientX; raton.y = e.clientY; });
document.addEventListener('visibilitychange', actualizarCanvas);

// Efecto de máquina de escribir
const frases = ['herramientas web', 'interfaces con estilo', 'soluciones con JavaScript'];
const tecleo = document.getElementById('tecleo');
let frase = 0;
let letra = frases[0].length;
let borrando = true;

function escribir() {
  letra += borrando ? -1 : 1;
  tecleo.textContent = frases[frase].slice(0, letra);
  let espera = borrando ? 40 : 80;
  if (!borrando && letra === frases[frase].length) {
    borrando = true;
    espera = 1600;
  } else if (borrando && letra === 0) {
    borrando = false;
    frase = (frase + 1) % frases.length;
  }
  programarEscritura(espera);
}
let timerEscritura = 0;
function programarEscritura(espera) {
  clearTimeout(timerEscritura);
  timerEscritura = 0;
  if (!sinMovimiento && !document.hidden) {
    timerEscritura = setTimeout(() => { timerEscritura = 0; escribir(); }, espera);
  }
}
if (!sinMovimiento) programarEscritura(1600);

// Aparición de secciones al hacer scroll
const observador = 'IntersectionObserver' in window ? new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observador.unobserve(e.target);
    }
  });
}, { threshold: 0.12 }) : null;
document.querySelectorAll('.revelar').forEach((s) => {
  if (observador) observador.observe(s);
  else s.classList.add('visible');
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearTimeout(timerEscritura); timerEscritura = 0; }
  else if (!sinMovimiento && !timerEscritura) programarEscritura(0);
});

// Barra de progreso y enlace activo
const barra = document.querySelector('.progreso');
const enlaces = document.querySelectorAll('nav ul a');

function alDesplazar() {
  const max = document.documentElement.scrollHeight - innerHeight;
  barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let actual = '';
  document.querySelectorAll('main section').forEach((s) => {
    if (s.getBoundingClientRect().top < innerHeight / 2) actual = `#${s.id}`;
  });
  enlaces.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === actual));
}
addEventListener('scroll', alDesplazar, { passive: true });
alDesplazar();

// Tarjetas con inclinación 3D y brillo
function animarTarjeta(tarjeta) {
  if (sinMovimiento) return;
  const fuerza = tarjeta.classList.contains('principal') ? 3 : 8;
  tarjeta.addEventListener('pointermove', (e) => {
    const r = tarjeta.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    tarjeta.style.setProperty('--x', `${x * 100}%`);
    tarjeta.style.setProperty('--y', `${y * 100}%`);
    tarjeta.style.transform =
      `perspective(900px) rotateX(${(0.5 - y) * fuerza}deg) rotateY(${(x - 0.5) * fuerza}deg)`;
  });
  tarjeta.addEventListener('pointerleave', () => { tarjeta.style.transform = ''; });
}
document.querySelectorAll('.tarjeta').forEach(animarTarjeta);

// Repositorios privados: se escriben a mano porque la API pública no los devuelve.
// Todo lo que pongas aquí es visible para cualquiera. Nunca pongas un token de GitHub en este archivo.
// Ejemplo: { nombre: 'Mi proyecto', descripcion: 'Qué hace.', tecnologias: ['HTML', 'JavaScript'] }
const privados = [
  {
    nombre: 'SHYRLEY',
    descripcion: 'Extensión de navegador para gestionar tickets: respuestas según el caso, plantillas editables, cierre temporizado y simulador de pruebas.',
    tecnologias: ['JavaScript', 'HTML', 'CSS'],
  },
  {
    nombre: 'LUCARIO-EXP',
    descripcion: 'Asistente de soporte técnico en el navegador: contexto del ticket, plantillas, seguimiento y control de envíos duplicados.',
    tecnologias: ['JavaScript', 'HTML', 'CSS', 'Manifest V3'],
  },
  {
    nombre: 'AIVO-SALUDO',
    descripcion: 'Extensión para Microsoft Edge que detecta tickets nuevos, notifica y envía un saludo personalizable.',
    tecnologias: ['JavaScript', 'HTML', 'CSS', 'Manifest V3'],
  },
];

privados.forEach(({ nombre, descripcion, tecnologias = [] }) => {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta';
  const insignia = document.createElement('span');
  insignia.className = 'insignia';
  insignia.textContent = '🔒 Código privado';
  const titulo = document.createElement('h3');
  titulo.textContent = nombre;
  const texto = document.createElement('p');
  texto.textContent = descripcion;
  const etiquetas = document.createElement('ul');
  etiquetas.className = 'etiquetas';
  tecnologias.forEach((t) => {
    const li = document.createElement('li');
    li.textContent = t;
    etiquetas.append(li);
  });
  tarjeta.append(insignia, titulo, texto, etiquetas);
  document.getElementById('mas-proyectos').append(tarjeta);
  animarTarjeta(tarjeta);
});

// Los repositorios públicos se solicitan cuando la sección se aproxima.
const destino = document.getElementById('mas-proyectos');
const todosGitHub = document.createElement('p');
todosGitHub.className = 'estado-github';
todosGitHub.innerHTML = '<a href="https://github.com/Lima-css" target="_blank" rel="noopener">Ver todos en GitHub</a> <span>(abre en una pestaña nueva)</span>';
const estadoGitHub = document.createElement('p');
estadoGitHub.className = 'estado-github';
estadoGitHub.setAttribute('role', 'status');
estadoGitHub.textContent = 'Cargando repositorios públicos…';
destino.after(estadoGitHub);
estadoGitHub.after(todosGitHub);
let repositoriosSolicitados = false;
async function cargarRepositorios() {
  if (repositoriosSolicitados) return;
  repositoriosSolicitados = true;
  try {
    const respuesta = await fetch('https://api.github.com/users/Lima-css/repos?sort=updated&per_page=12');
    if (!respuesta.ok) throw new Error('No se pudieron cargar los repositorios.');
    const repos = await respuesta.json();
    const excluidos = ['activaciones', 'lima-css', 'lima-css.github.io', 'portafolio'];
    const publicos = repos.filter((r) => !r.fork && !excluidos.includes(r.name.toLowerCase()));
    if (!publicos.length) estadoGitHub.textContent = 'No hay repositorios públicos adicionales para mostrar.';
    else estadoGitHub.remove();
    publicos.forEach((r) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tarjeta';
        const titulo = document.createElement('h3');
        titulo.textContent = r.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (letra) => letra.toUpperCase());
        const texto = document.createElement('p');
        texto.textContent = r.description || r.language || 'Proyecto en GitHub';
        const enlace = document.createElement('a');
        enlace.href = r.html_url;
        enlace.target = '_blank';
        enlace.rel = 'noopener';
        enlace.textContent = `Ver código de ${titulo.textContent} (abre en pestaña nueva)`;
        tarjeta.append(titulo, texto, enlace);
        destino.append(tarjeta);
        animarTarjeta(tarjeta);
      });
  } catch {
    estadoGitHub.textContent = 'No se pudieron cargar los repositorios. Puedes consultar el perfil directamente.';
  }
}
if ('IntersectionObserver' in window) {
  const reposObserver = new IntersectionObserver((entradas) => {
    if (entradas.some((entrada) => entrada.isIntersecting)) {
      cargarRepositorios();
      reposObserver.disconnect();
    }
  }, { rootMargin: '200px' });
  reposObserver.observe(document.getElementById('proyectos'));
} else {
  cargarRepositorios();
}
