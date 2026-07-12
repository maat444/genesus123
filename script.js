// Referencias al canvas y al contexto de dibujo.
const canvas = document.getElementById('cosmos-canvas');
const ctx = canvas.getContext('2d');

// Medidas del área visible y colecciones de elementos animados.
let width = 0;
let height = 0;
let particles = [];
let shootingStars = [];

// Ajusta el tamaño del canvas al viewport actual.
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}
window.addEventListener('resize', resize);
resize();

// Representa una estrella fija del fondo con movimiento leve y brillo suave.
class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
        this.size = Math.random() * 4 + 2;
        this.baseSize = this.size;
        this.opacity = Math.random() * 0.9 + 0.4;
        this.twinkle = Math.random() * 1000;
        const colors = ['rgb(195, 247, 250, ', 'rgb(177, 233, 214, ', 'rgb(243, 238, 210, '];
        this.colorPrefix = colors[Math.floor(Math.random() * colors.length)];
        this.flashChance = Math.random() * 0.015 + 0.005;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    draw(time) {
        // Hace que las estrellas tengan un leve pulso de brillo con el tiempo.
        const pulse = 0.7 + 0.3 * Math.sin((time + this.twinkle) * 0.0015);
        const glow = this.opacity * pulse;
        const radius = this.baseSize * (this.flashChance > 0.008 ? 1 : 1.4 + pulse * 0.3);
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = this.colorPrefix + glow + ')';
        ctx.fill();
    }
}

// Representa una estrella fugaz que cruza la pantalla con un trazo suave.
class ShootingStar {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height * 0.35;
        this.len = Math.random() * 90 + 60;
        this.vx = 2.2 + Math.random() * 1.6;
        this.vy = 0.6 + Math.random() * 0.7;
        this.life = 0;
        this.maxLife = 40 + Math.random() * 25;
        this.opacity = 0;
        this.fadeOutStart = 24 + Math.random() * 10;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life += 1;
        this.opacity = this.life < this.fadeOutStart
            ? Math.min(1, this.life / 12)
            : Math.max(0, 1 - (this.life - this.fadeOutStart) / (this.maxLife - this.fadeOutStart));
    }

    draw() {
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x - this.len, this.y - this.len * 0.25);
        gradient.addColorStop(0, `rgba(255,255,255,${this.opacity})`);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.len, this.y - this.len * 0.25);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    isDead() {
        return this.life > this.maxLife || this.x > width + 150 || this.y > height + 150;
    }
}

// Inicializa el sistema de estrellas del fondo.
function initParticles() {
    particles = [];
    const particleCount = window.innerWidth < 768 ? 70 : 160;
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

// Genera estrellas fugaces con baja frecuencia para un efecto más sutil.
function spawnShootingStar() {
    if (Math.random() < 0.0025) {
        shootingStars.push(new ShootingStar());
    }
}

// Dibuja el fondo cósmico en cada fotograma.
function animate(time) {
    ctx.clearRect(0, 0, width, height);
    spawnShootingStar();

    for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        p1.update();
        p1.draw(time);

        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(100, 50, 255, ${0.15 - distance / 1000})`;
                ctx.lineWidth = 3.9;
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
    }

    shootingStars.forEach((star) => {
        star.update();
        star.draw();
    });
    shootingStars = shootingStars.filter((star) => !star.isDead());

    requestAnimationFrame(animate);
}

initParticles();
animate();

// Cursor personalizado: sigue el movimiento del mouse con un efecto flotante.
const cursorFollower = document.getElementById('cursor-follower');
const cursorDot = document.getElementById('cursor-dot');

document.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;
    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;
    cursorFollower.animate({ left: `${posX}px`, top: `${posY}px` }, { duration: 500, fill: 'forwards' });
});

// Activa el estado hover del cursor al pasar sobre las cards.
const interactiveElements = document.querySelectorAll('.gen-card');
interactiveElements.forEach((el) => {
    el.addEventListener('mouseenter', () => cursorFollower.classList.add('active'));
    el.addEventListener('mouseleave', () => cursorFollower.classList.remove('active'));
});

// Rotación del ticker superior entre mensajes de bienvenida e indicaciones.
const tickerItems = Array.from(document.querySelectorAll('.ticker-item'));
let tickerIndex = 0;

function showTicker(index) {
    tickerItems.forEach((item, itemIndex) => {
        item.classList.toggle('active', itemIndex === index);
    });
}

setInterval(() => {
    tickerIndex = (tickerIndex + 1) % tickerItems.length;
    showTicker(tickerIndex);
}, 2500);

showTicker(tickerIndex);

// Modal de contenido para cada card.
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const modalClose = document.querySelector('.modal-close');

// Convierte texto en formato Markdown simple a HTML para mostrarlo dentro del modal.
function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function parseMarkdown(markdown) {
    const normalized = (markdown || '').trim();
    if (!normalized) return '<p>Sin contenido disponible.</p>';

    const blocks = normalized.split(/\n\s*\n/);
    return blocks.map((block) => {
        const trimmed = block.trim();
        if (!trimmed) return '';

        if (/^[-*]\s+/.test(trimmed)) {
            const items = trimmed
                .split('\n')
                .filter((line) => line.trim())
                .map((line) => `<li>${escapeHtml(line.replace(/^[-*]\s+/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'))}</li>`)
                .join('');
            return `<ul>${items}</ul>`;
        }

        const escaped = escapeHtml(trimmed);
        const withBold = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        const withParagraphs = withBold.replace(/\n/g, '<br>');
        return `<p>${withParagraphs}</p>`;
    }).join('');
}

function renderModalContent(rawContent, contentType = '') {
    const normalized = (rawContent || '').trim();
    if (!normalized) return '<p>Sin contenido disponible.</p>';

    const looksLikeHtml = /<!doctype|<(html|body|head|p|h[1-6]|ul|ol|li|div|section|article|strong|em|b|i|span)[^>]*>/i.test(normalized)
        || contentType.includes('text/html');

    if (looksLikeHtml) {
        try {
            const parser = new DOMParser();
            const doc = parser.parseFromString(normalized, 'text/html');
            const textFromHtml = (doc.body?.innerText || doc.documentElement?.textContent || normalized)
                .replace(/\u00a0/g, ' ')
                .replace(/\r/g, '')
                .replace(/\n{3,}/g, '\n\n');
            return parseMarkdown(textFromHtml);
        } catch (error) {
            console.warn('No se pudo interpretar el contenido HTML del modal:', error);
        }
    }

    return parseMarkdown(normalized);
}

// Carga el contenido del archivo Markdown asociado a la card y lo muestra en el modal.
async function openModal(card) {
    const title = card.getAttribute('data-title') || 'Título';
    const markdownPath = card.getAttribute('data-markdown');
    const fallbackText = card.getAttribute('data-text') || 'Texto';
    const accent = card.getAttribute('data-accent') || '#00f3ff';

    modalTitle.textContent = title;
    modalText.innerHTML = '<p>Cargando contenido...</p>';
    modal.style.setProperty('--modal-accent', accent);
    modal.classList.add('open');
    document.body.classList.add('modal-open');

    try {
        if (markdownPath) {
            const response = await fetch(markdownPath, { cache: 'no-store' });
            const contentType = response.headers.get('content-type') || '';
            if (!response.ok) throw new Error('No se pudo cargar el archivo Markdown');
            const rawContent = await response.text();
            modalText.innerHTML = renderModalContent(rawContent, contentType);
        } else {
            modalText.innerHTML = renderModalContent(fallbackText);
        }
    } catch (error) {
        console.warn('No se pudo cargar el contenido Markdown:', error);
        modalText.innerHTML = renderModalContent(fallbackText);
    }
}

function closeModal() {
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
}

// Crea estrellas decorativas dentro de cada card y las hace parpadear ocasionalmente.
document.querySelectorAll('.gen-card').forEach((card) => {
    const starLayer = card.querySelector('.card-stars');
    const stars = [];

    for (let i = 0; i < 10; i++) {
        const star = document.createElement('span');
        const size = 2 + Math.random() * 2.6;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.opacity = `${0.3 + Math.random() * 0.6}`;
        star.style.animationDelay = `${Math.random() * 5}s`;
        if (Math.random() > 0.8) {
            star.classList.add('bright');
        }
        stars.push(star);
        starLayer.appendChild(star);
    }

    setInterval(() => {
        const randomStar = stars[Math.floor(Math.random() * stars.length)];
        randomStar.classList.toggle('bright');
        setTimeout(() => randomStar.classList.remove('bright'), 700);
    }, 1800 + Math.random() * 1600);

    card.addEventListener('click', () => openModal(card));
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openModal(card);
        }
    });
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

modalClose.addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});