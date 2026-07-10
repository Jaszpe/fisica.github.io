const DEFAULTS = {
    v0: 20,
    angulo: 45,
    alturaInicial: 0,
    gravedad: 9.8,
    objetivo: 45
};

const els = {
    pantallaInicio: document.getElementById('pantallaInicio'),
    pantallaInfo: document.getElementById('pantallaInfo'),
    pantallaJuego: document.getElementById('pantallaJuego'),
    btnJugar: document.getElementById('btnJugar'),
    btnQueEs: document.getElementById('btnQueEs'),
    btnInfoJugar: document.getElementById('btnInfoJugar'),
    btnVolverInicio: document.getElementById('btnVolverInicio'),
    btnMenu: document.getElementById('btnMenu'),
    btnMusica: document.getElementById('btnMusica'),
    musicaFondo: document.getElementById('musicaFondo'),
    sonidoClick: document.getElementById('sonidoClick'),
    v0: document.getElementById('v0'),
    v0Num: document.getElementById('v0_num'),
    angulo: document.getElementById('angulo'),
    anguloNum: document.getElementById('angulo_num'),
    alturaInicial: document.getElementById('alturaInicial'),
    gravedad: document.getElementById('gravedad'),
    objetivo: document.getElementById('objetivo'),
    objetivoNum: document.getElementById('objetivo_num'),
    tiempo: document.getElementById('tiempo'),
    alcance: document.getElementById('alcance'),
    altura: document.getElementById('altura'),
    velocidad: document.getElementById('velocidad'),
    precision: document.getElementById('precision'),
    vx: document.getElementById('vx'),
    vy: document.getElementById('vy'),
    anguloOptimo: document.getElementById('anguloOptimo'),
    hudTiempo: document.getElementById('hudTiempo'),
    hudPosicion: document.getElementById('hudPosicion'),
    hudVelocidad: document.getElementById('hudVelocidad'),
    hudObjetivo: document.getElementById('hudObjetivo'),
    hudPrecision: document.getElementById('hudPrecision'),
    overlayReto: document.getElementById('overlayReto'),
    mensajeGanador: document.getElementById('mensajeGanador'),
    estado: document.getElementById('estado'),
    tablaBody: document.getElementById('tablaBody'),
    canvas: document.getElementById('trayectoriaCanvas'),
    btnAnimar: document.getElementById('btnAnimar'),
    btnReiniciar: document.getElementById('btnReiniciar'),
    btnObjetivo: document.getElementById('btnObjetivo'),
    btnExportar: document.getElementById('btnExportar'),
    btnDesafio: document.getElementById('btnDesafio'),
    mensajeMision: document.getElementById('mensajeMision'),
    puntaje: document.getElementById('puntaje'),
    intentos: document.getElementById('intentos'),
    mejorPrecision: document.getElementById('mejorPrecision')
};

let ultimoResultado = null;
let animacionId = null;
let inicioAnimacion = 0;
let musicaActiva = false;
let lanzamientoEvaluado = false;
let puntaje = 0;
let intentos = 0;
let mejorPrecision = Infinity;
let retoActivo = false;
let retoGanado = false;
const MARGEN_GANADOR = 3;

function numero(elemento, fallback) {
    const valor = parseFloat(elemento.value);
    return Number.isFinite(valor) ? valor : fallback;
}

function formato(valor, decimales = 2) {
    return Number.isFinite(valor) ? valor.toFixed(decimales) : '--';
}

function limitar(valor, min, max) {
    return Math.min(Math.max(valor, min), max);
}

function mostrarPantalla(nombre) {
    const pantallas = [els.pantallaInicio, els.pantallaInfo, els.pantallaJuego];
    pantallas.forEach(pantalla => pantalla.classList.add('is-hidden'));

    if (nombre === 'inicio') els.pantallaInicio.classList.remove('is-hidden');
    if (nombre === 'info') els.pantallaInfo.classList.remove('is-hidden');
    if (nombre === 'juego') {
        els.pantallaJuego.classList.remove('is-hidden');
        simular();
    }
}

function iniciarMusica() {
    if (!els.musicaFondo || musicaActiva) return;
    els.musicaFondo.volume = 0.38;
    els.musicaFondo.play()
        .then(() => {
            musicaActiva = true;
            els.btnMusica.textContent = 'Pausar musica';
        })
        .catch(() => {
            musicaActiva = false;
        });
}

function alternarMusica() {
    if (!els.musicaFondo) return;
    if (musicaActiva) {
        els.musicaFondo.pause();
        musicaActiva = false;
        els.btnMusica.textContent = 'Musica';
    } else {
        iniciarMusica();
    }
}

function reproducirClick() {
    if (!els.sonidoClick) return;
    els.sonidoClick.currentTime = 0;
    els.sonidoClick.volume = 0.55;
    els.sonidoClick.play().catch(() => {});
}

function leerParametros() {
    const v0 = limitar(numero(els.v0Num, DEFAULTS.v0), 1, 100);
    const angulo = limitar(numero(els.anguloNum, DEFAULTS.angulo), 0, 90);
    const alturaInicial = limitar(numero(els.alturaInicial, DEFAULTS.alturaInicial), 0, 200);
    const gravedad = limitar(numero(els.gravedad, DEFAULTS.gravedad), 0.1, 30);
    const objetivo = limitar(numero(els.objetivoNum, DEFAULTS.objetivo), 5, 250);

    els.v0.value = v0;
    els.v0Num.value = v0;
    els.angulo.value = angulo;
    els.anguloNum.value = angulo;
    els.alturaInicial.value = alturaInicial;
    els.gravedad.value = gravedad;
    els.objetivo.value = objetivo;
    els.objetivoNum.value = objetivo;

    return { v0, angulo, alturaInicial, gravedad, objetivo };
}

function calcularTrayectoria({ v0, angulo, alturaInicial, gravedad, objetivo }) {
    const angRad = angulo * Math.PI / 180;
    const v0x = v0 * Math.cos(angRad);
    const v0y = v0 * Math.sin(angRad);
    const discriminante = v0y * v0y + 2 * gravedad * alturaInicial;
    const tiempoVuelo = (v0y + Math.sqrt(discriminante)) / gravedad;
    const alcance = v0x * tiempoVuelo;
    const alturaMax = alturaInicial + (v0y * v0y) / (2 * gravedad);
    const vyImpacto = v0y - gravedad * tiempoVuelo;
    const velImpacto = Math.hypot(v0x, vyImpacto);
    const anguloOptimo = Math.atan(v0 / Math.sqrt(v0 * v0 + 2 * gravedad * alturaInicial)) * 180 / Math.PI;
    const precision = Math.abs(alcance - objetivo);

    const pasos = Math.max(90, Math.ceil(tiempoVuelo / 0.022));
    const trayectoria = [];

    for (let i = 0; i <= pasos; i++) {
        const t = (tiempoVuelo * i) / pasos;
        const x = v0x * t;
        const y = Math.max(0, alturaInicial + v0y * t - 0.5 * gravedad * t * t);
        const vy = v0y - gravedad * t;

        trayectoria.push({
            t,
            x,
            y,
            v: Math.hypot(v0x, vy)
        });
    }

    return {
        parametros: { v0, angulo, alturaInicial, gravedad, objetivo },
        v0x,
        v0y,
        tiempoVuelo,
        alcance,
        alturaMax,
        velImpacto,
        anguloOptimo,
        precision,
        trayectoria
    };
}

function simular() {
    cancelarAnimacion();
    const parametros = leerParametros();
    ultimoResultado = calcularTrayectoria(parametros);
    lanzamientoEvaluado = false;
    retoGanado = false;
    ocultarGanador();

    els.tiempo.textContent = `${formato(ultimoResultado.tiempoVuelo)} s`;
    els.alcance.textContent = `${formato(ultimoResultado.alcance)} m`;
    els.altura.textContent = `${formato(ultimoResultado.alturaMax)} m`;
    els.velocidad.textContent = `${formato(ultimoResultado.velImpacto)} m/s`;
    els.precision.textContent = `${formato(ultimoResultado.precision)} m`;
    els.vx.textContent = `${formato(ultimoResultado.v0x)} m/s`;
    els.vy.textContent = `${formato(ultimoResultado.v0y)} m/s`;
    els.anguloOptimo.textContent = `${formato(ultimoResultado.anguloOptimo, 1)} grados`;
    els.estado.textContent = mensajePrecision(ultimoResultado.precision);
    els.hudObjetivo.textContent = `${formato(ultimoResultado.parametros.objetivo)} m`;
    els.hudPrecision.textContent = `${formato(ultimoResultado.precision)} m`;
    els.overlayReto.textContent = retoActivo ? `${formato(ultimoResultado.parametros.objetivo)} m` : 'Libre';
    if (retoActivo) {
        actualizarMensajeMision(`Reto activo: ajusta los calculos para impactar el planeta objetivo en ${formato(ultimoResultado.parametros.objetivo)} m.`, 'warn');
    } else {
        actualizarMensajeMision('Ajusta el disparo y lanza el meteorito.', 'warn');
    }
    actualizarBloqueoObjetivo();

    actualizarTabla(ultimoResultado.trayectoria);
    actualizarHud(ultimoResultado.trayectoria[0]);
    dibujarTrayectoria(ultimoResultado);
}

function mensajePrecision(precision) {
    if (precision <= 2) return 'Impacto perfecto';
    if (precision <= 8) return 'Muy cerca del objetivo';
    if (precision <= 18) return 'Ajusta un poco mas';
    return 'Objetivo lejos';
}

function puntosPorPrecision(precision) {
    if (precision <= 2) return 120;
    if (precision <= 5) return 85;
    if (precision <= 10) return 55;
    if (precision <= 20) return 25;
    return 5;
}

function evaluarLanzamiento() {
    if (!ultimoResultado || lanzamientoEvaluado) return;
    lanzamientoEvaluado = true;
    intentos += 1;
    const puntos = puntosPorPrecision(ultimoResultado.precision);
    puntaje += puntos;
    mejorPrecision = Math.min(mejorPrecision, ultimoResultado.precision);

    let texto = `Impacto a ${formato(ultimoResultado.precision)} m del objetivo. +${puntos} puntos.`;
    let estado = 'warn';
    if (ultimoResultado.precision <= MARGEN_GANADOR) {
        texto = `Impacto perfecto. Diferencia: ${formato(ultimoResultado.precision)} m. +${puntos} puntos.`;
        estado = 'success';
        if (retoActivo) {
            retoGanado = true;
            texto = `GANADOR: el meteorito llego al planeta objetivo con ${formato(ultimoResultado.precision)} m de diferencia.`;
            mostrarGanador();
        }
    } else if (ultimoResultado.precision <= 10) {
        texto = `Buen tiro. Solo faltaron ${formato(ultimoResultado.precision)} m. +${puntos} puntos.`;
        estado = 'success';
    }

    actualizarMarcador();
    actualizarMensajeMision(texto, estado);
}

function mostrarGanador() {
    els.mensajeGanador.classList.remove('is-hidden');
    els.estado.textContent = 'Reto ganado';
}

function ocultarGanador() {
    els.mensajeGanador.classList.add('is-hidden');
}

function actualizarBloqueoObjetivo() {
    els.objetivo.disabled = retoActivo;
    els.objetivoNum.disabled = retoActivo;
}

function actualizarMarcador() {
    els.puntaje.textContent = String(puntaje);
    els.intentos.textContent = String(intentos);
    els.mejorPrecision.textContent = Number.isFinite(mejorPrecision) ? `${formato(mejorPrecision)} m` : '-- m';
}

function actualizarMensajeMision(texto, estado) {
    els.mensajeMision.textContent = texto;
    els.mensajeMision.classList.remove('success', 'warn');
    if (estado) els.mensajeMision.classList.add(estado);
}

function actualizarTabla(trayectoria) {
    const indices = [0, 0.25, 0.5, 0.75, 1].map(p => Math.round((trayectoria.length - 1) * p));
    els.tablaBody.innerHTML = '';

    indices.forEach((idx, index) => {
        const punto = trayectoria[idx];
        const row = els.tablaBody.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = formato(punto.t);
        row.insertCell(2).textContent = formato(punto.x);
        row.insertCell(3).textContent = formato(punto.y);
        row.insertCell(4).textContent = formato(punto.v);
    });
}

function obtenerEscalas(resultado) {
    const { canvas } = els;
    const margen = { top: 44, right: 34, bottom: 54, left: 66 };
    const maxX = Math.max(resultado.alcance, resultado.parametros.objetivo, 1);
    const maxY = Math.max(resultado.alturaMax, resultado.parametros.alturaInicial, 1);
    const ancho = canvas.width;
    const alto = canvas.height;
    const escalaX = (ancho - margen.left - margen.right) / (maxX * 1.08);
    const escalaY = (alto - margen.top - margen.bottom) / (maxY * 1.18);

    return {
        margen,
        ancho,
        alto,
        maxX: maxX * 1.08,
        maxY: maxY * 1.18,
        x: valor => margen.left + valor * escalaX,
        y: valor => alto - margen.bottom - valor * escalaY
    };
}

function dibujarTrayectoria(resultado, progreso = 1) {
    const ctx = els.canvas.getContext('2d');
    const escala = obtenerEscalas(resultado);
    const puntos = resultado.trayectoria;
    const limite = Math.max(1, Math.floor((puntos.length - 1) * progreso));

    ctx.clearRect(0, 0, escala.ancho, escala.alto);
    dibujarFondoJuego(ctx, escala);
    dibujarObjetivo(ctx, escala, resultado.parametros.objetivo);
    dibujarLinea(ctx, escala, puntos, puntos.length - 1, 'rgba(203, 213, 225, 0.34)', 2);
    dibujarLinea(ctx, escala, puntos, limite, '#f97316', 4);
    dibujarPuntosClave(ctx, escala, resultado, limite);
    dibujarMeteorito(ctx, escala, puntos, limite, progreso);
    actualizarHud(puntos[limite]);
}

function dibujarFondoJuego(ctx, escala) {
    const cielo = ctx.createLinearGradient(0, 0, 0, escala.alto);
    cielo.addColorStop(0, '#07111f');
    cielo.addColorStop(0.55, '#13294b');
    cielo.addColorStop(1, '#243b53');
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, escala.ancho, escala.alto);

    dibujarEstrellas(ctx, escala);

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
    ctx.lineWidth = 1;
    ctx.font = '13px Segoe UI, Arial';
    ctx.fillStyle = '#cbd5e1';

    for (let i = 0; i <= 5; i++) {
        const xValor = escala.maxX * i / 5;
        const yValor = escala.maxY * i / 5;
        const x = escala.x(xValor);
        const y = escala.y(yValor);

        ctx.beginPath();
        ctx.moveTo(x, escala.margen.top);
        ctx.lineTo(x, escala.alto - escala.margen.bottom);
        ctx.moveTo(escala.margen.left, y);
        ctx.lineTo(escala.ancho - escala.margen.right, y);
        ctx.stroke();

        ctx.fillText(xValor.toFixed(0), x - 10, escala.alto - 24);
        if (i > 0) ctx.fillText(yValor.toFixed(1), 18, y + 4);
    }

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(escala.margen.left, escala.margen.top);
    ctx.lineTo(escala.margen.left, escala.alto - escala.margen.bottom);
    ctx.lineTo(escala.ancho - escala.margen.right, escala.alto - escala.margen.bottom);
    ctx.stroke();

    const sueloY = escala.alto - escala.margen.bottom;
    const suelo = ctx.createLinearGradient(0, sueloY - 18, 0, escala.alto);
    suelo.addColorStop(0, '#22c55e');
    suelo.addColorStop(1, '#14532d');
    ctx.fillStyle = suelo;
    ctx.fillRect(escala.margen.left, sueloY - 10, escala.ancho - escala.margen.left - escala.margen.right, 10);

    dibujarPlaneta(ctx, escala.margen.left, sueloY - 10, 36, '#38bdf8', '#0f766e', 'Planeta 1');

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 14px Segoe UI, Arial';
    ctx.fillText('Distancia (m)', escala.ancho / 2 - 40, escala.alto - 10);

    ctx.save();
    ctx.translate(18, escala.alto / 2 + 32);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Altura (m)', 0, 0);
    ctx.restore();
}

function dibujarPlaneta(ctx, x, y, radio, color1, color2, etiqueta) {
    const grad = ctx.createRadialGradient(x - radio * 0.35, y - radio * 0.35, 4, x, y, radio);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.2, color1);
    grad.addColorStop(1, color2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radio, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '700 12px Segoe UI, Arial';
    ctx.fillText(etiqueta, x - 30, y + radio + 18);
}

function dibujarEstrellas(ctx, escala) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 60; i++) {
        const x = (i * 137) % escala.ancho;
        const y = 18 + ((i * 73) % Math.max(1, escala.alto - 130));
        const radio = i % 7 === 0 ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(x, y, radio, 0, Math.PI * 2);
        ctx.fill();
    }
}

function dibujarObjetivo(ctx, escala, objetivo) {
    const sueloY = escala.alto - escala.margen.bottom;
    const x = escala.x(objetivo);

    ctx.save();
    dibujarPlaneta(ctx, x, sueloY - 10, 28, '#facc15', '#7c2d12', 'Planeta 2');
    ctx.strokeStyle = '#facc15';
    ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, sueloY - 8, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, sueloY - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 13px Segoe UI, Arial';
    ctx.fillText(retoActivo ? 'Reto' : 'Objetivo', x - 18, sueloY - 48);
    ctx.restore();
}

function dibujarLinea(ctx, escala, puntos, limite, color, grosor) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = grosor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i <= limite; i++) {
        const x = escala.x(puntos[i].x);
        const y = escala.y(puntos[i].y);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }

    ctx.stroke();
}

function dibujarPuntosClave(ctx, escala, resultado, limite) {
    const puntos = resultado.trayectoria;
    const indices = [0, Math.round((puntos.length - 1) * 0.5), puntos.length - 1];

    indices.forEach((idx) => {
        if (idx > limite) return;
        const punto = puntos[idx];
        const color = idx === 0 ? '#22c55e' : idx === puntos.length - 1 ? '#ef4444' : '#facc15';
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(escala.x(punto.x), escala.y(punto.y), 7, 0, Math.PI * 2);
        ctx.fill();
    });

    const actual = puntos[limite];
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(escala.x(actual.x), escala.y(actual.y), 4, 0, Math.PI * 2);
    ctx.fill();
}

function dibujarMeteorito(ctx, escala, puntos, limite, progreso) {
    const actual = puntos[limite];
    const anterior = puntos[Math.max(0, limite - 2)];
    const x = escala.x(actual.x);
    const y = escala.y(actual.y);
    const ax = escala.x(anterior.x);
    const ay = escala.y(anterior.y);
    const angulo = Math.atan2(y - ay, x - ax);
    const pulso = 1 + Math.sin(progreso * Math.PI * 18) * 0.08;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angulo);

    const fuego = ctx.createLinearGradient(-58, 0, -8, 0);
    fuego.addColorStop(0, 'rgba(239, 68, 68, 0)');
    fuego.addColorStop(0.35, 'rgba(239, 68, 68, 0.55)');
    fuego.addColorStop(0.7, 'rgba(249, 115, 22, 0.85)');
    fuego.addColorStop(1, 'rgba(250, 204, 21, 0.95)');
    ctx.fillStyle = fuego;
    ctx.beginPath();
    ctx.moveTo(-62 * pulso, 0);
    ctx.quadraticCurveTo(-28, -22 * pulso, -8, -8);
    ctx.quadraticCurveTo(-18, 0, -8, 8);
    ctx.quadraticCurveTo(-30, 22 * pulso, -62 * pulso, 0);
    ctx.fill();

    const roca = ctx.createRadialGradient(-4, -5, 3, 0, 0, 18);
    roca.addColorStop(0, '#fca5a5');
    roca.addColorStop(0.38, '#92400e');
    roca.addColorStop(1, '#292524');
    ctx.fillStyle = roca;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(10, 12);
    ctx.lineTo(-5, 15);
    ctx.lineTo(-17, 7);
    ctx.lineTo(-15, -8);
    ctx.lineTo(-2, -16);
    ctx.lineTo(12, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 237, 213, 0.75)';
    ctx.beginPath();
    ctx.arc(4, -5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (limite >= puntos.length - 1) {
        dibujarImpacto(ctx, x, y);
    }
}

function dibujarImpacto(ctx, x, y) {
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
        const angulo = (Math.PI * 2 * i) / 10;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angulo) * 28, y + Math.sin(angulo) * 18);
        ctx.stroke();
    }
    ctx.restore();
}

function actualizarHud(punto) {
    if (!punto) return;
    els.hudTiempo.textContent = `${formato(punto.t)} s`;
    els.hudPosicion.textContent = `${formato(punto.x)} m, ${formato(punto.y)} m`;
    els.hudVelocidad.textContent = `${formato(punto.v)} m/s`;
}

function animar() {
    if (!ultimoResultado) simular();
    cancelarAnimacion();
    lanzamientoEvaluado = false;
    inicioAnimacion = performance.now();
    els.estado.textContent = 'Meteorito en vuelo';

    function frame(ahora) {
        const duracion = Math.max(1400, Math.min(5600, ultimoResultado.tiempoVuelo * 900));
        const progreso = limitar((ahora - inicioAnimacion) / duracion, 0, 1);
        dibujarTrayectoria(ultimoResultado, progreso);

        if (progreso < 1) {
            animacionId = requestAnimationFrame(frame);
        } else {
            els.estado.textContent = mensajePrecision(ultimoResultado.precision);
            evaluarLanzamiento();
            animacionId = null;
        }
    }

    animacionId = requestAnimationFrame(frame);
}

function exportarExcel() {
    if (!ultimoResultado) simular();

    const resumen = [
        ['Parametro', 'Valor', 'Unidad'],
        ['Velocidad inicial', formato(ultimoResultado.parametros.v0), 'm/s'],
        ['Angulo de lanzamiento', formato(ultimoResultado.parametros.angulo), 'grados'],
        ['Altura inicial', formato(ultimoResultado.parametros.alturaInicial), 'm'],
        ['Gravedad', formato(ultimoResultado.parametros.gravedad), 'm/s2'],
        ['Objetivo de impacto', formato(ultimoResultado.parametros.objetivo), 'm'],
        ['Precision al objetivo', formato(ultimoResultado.precision), 'm'],
        ['Puntaje acumulado', puntaje, 'puntos'],
        ['Intentos', intentos, 'lanzamientos'],
        ['Mejor precision', Number.isFinite(mejorPrecision) ? formato(mejorPrecision) : '--', 'm'],
        ['Tiempo de vuelo', formato(ultimoResultado.tiempoVuelo), 's'],
        ['Alcance horizontal', formato(ultimoResultado.alcance), 'm'],
        ['Altura maxima', formato(ultimoResultado.alturaMax), 'm'],
        ['Velocidad de impacto', formato(ultimoResultado.velImpacto), 'm/s'],
        ['Velocidad X inicial', formato(ultimoResultado.v0x), 'm/s'],
        ['Velocidad Y inicial', formato(ultimoResultado.v0y), 'm/s'],
        ['Angulo optimo estimado', formato(ultimoResultado.anguloOptimo, 1), 'grados']
    ];
    const detalle = [
        ['#', 'Tiempo (s)', 'X (m)', 'Y (m)', 'Velocidad (m/s)'],
        ...ultimoResultado.trayectoria.map((punto, index) => [
            index + 1,
            formato(punto.t),
            formato(punto.x),
            formato(punto.y),
            formato(punto.v)
        ])
    ];

    const html = `
        <html>
        <head><meta charset="UTF-8"></head>
        <body>
            <h2>Resumen de simulacion del meteorito</h2>
            ${tablaHtml(resumen)}
            <h2>Datos completos de trayectoria</h2>
            ${tablaHtml(detalle)}
        </body>
        </html>
    `;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `trayectoria_meteorito_${fechaArchivo()}.xls`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
    els.estado.textContent = 'Excel exportado';
}

function tablaHtml(filas) {
    return `<table border="1" style="border-collapse:collapse">
        ${filas.map((fila, index) => `<tr>${fila.map(celda => {
            const tag = index === 0 ? 'th' : 'td';
            return `<${tag}>${String(celda).replace(/[<>&]/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[char]))}</${tag}>`;
        }).join('')}</tr>`).join('')}
    </table>`;
}

function fechaArchivo() {
    const fecha = new Date();
    return [
        fecha.getFullYear(),
        String(fecha.getMonth() + 1).padStart(2, '0'),
        String(fecha.getDate()).padStart(2, '0'),
        String(fecha.getHours()).padStart(2, '0'),
        String(fecha.getMinutes()).padStart(2, '0')
    ].join('');
}

function cancelarAnimacion() {
    if (animacionId) {
        cancelAnimationFrame(animacionId);
        animacionId = null;
    }
}

function reiniciar() {
    retoActivo = false;
    retoGanado = false;
    ocultarGanador();
    els.v0.value = DEFAULTS.v0;
    els.v0Num.value = DEFAULTS.v0;
    els.angulo.value = DEFAULTS.angulo;
    els.anguloNum.value = DEFAULTS.angulo;
    els.alturaInicial.value = DEFAULTS.alturaInicial;
    els.gravedad.value = DEFAULTS.gravedad;
    els.objetivo.value = DEFAULTS.objetivo;
    els.objetivoNum.value = DEFAULTS.objetivo;
    puntaje = 0;
    intentos = 0;
    mejorPrecision = Infinity;
    actualizarMarcador();
    actualizarBloqueoObjetivo();
    document.querySelectorAll('[data-gravity]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.gravity === String(DEFAULTS.gravedad));
    });
    simular();
}

function nuevoObjetivo() {
    retoActivo = false;
    retoGanado = false;
    ocultarGanador();
    actualizarBloqueoObjetivo();
    const alcanceActual = ultimoResultado ? ultimoResultado.alcance : DEFAULTS.objetivo;
    const base = Math.max(20, Math.min(240, alcanceActual));
    const variacion = Math.round((Math.random() * 50) - 25);
    const objetivo = limitar(Math.round(base + variacion), 5, 250);
    els.objetivo.value = objetivo;
    els.objetivoNum.value = objetivo;
    simular();
}

function aplicarPreset(tipo) {
    if (tipo === 'alto') {
        els.angulo.value = 68;
        els.anguloNum.value = 68;
        els.v0.value = Math.max(numero(els.v0Num, DEFAULTS.v0), 24);
        els.v0Num.value = els.v0.value;
    }
    if (tipo === 'rasante') {
        els.angulo.value = 24;
        els.anguloNum.value = 24;
        els.v0.value = Math.max(numero(els.v0Num, DEFAULTS.v0), 30);
        els.v0Num.value = els.v0.value;
    }
    if (tipo === 'optimo') {
        const gravedad = numero(els.gravedad, DEFAULTS.gravedad);
        const alturaInicial = numero(els.alturaInicial, DEFAULTS.alturaInicial);
        const v0 = numero(els.v0Num, DEFAULTS.v0);
        const anguloOptimo = Math.atan(v0 / Math.sqrt(v0 * v0 + 2 * gravedad * alturaInicial)) * 180 / Math.PI;
        els.angulo.value = Math.round(anguloOptimo);
        els.anguloNum.value = Math.round(anguloOptimo);
    }
    simular();
    actualizarMensajeMision('Preset aplicado. Lanza para medir la precision.', 'success');
}

function activarDesafio() {
    const velocidades = [18, 24, 32, 40, 52];
    const alturas = [0, 8, 15, 25, 40];
    const gravedades = [1.62, 3.71, 9.8, 24.79];
    const v = velocidades[Math.floor(Math.random() * velocidades.length)];
    const h = alturas[Math.floor(Math.random() * alturas.length)];
    const g = gravedades[Math.floor(Math.random() * gravedades.length)];
    const objetivo = Math.round(limitar(20 + Math.random() * 155, 15, 220));
    retoActivo = true;
    retoGanado = false;
    ocultarGanador();

    els.v0.value = v;
    els.v0Num.value = v;
    els.alturaInicial.value = h;
    els.gravedad.value = g;
    els.objetivo.value = objetivo;
    els.objetivoNum.value = objetivo;
    document.querySelectorAll('[data-gravity]').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.gravity) === g);
    });

    simular();
    actualizarBloqueoObjetivo();
    actualizarMensajeMision(`Reto activo: el planeta objetivo esta en ${objetivo} m. Ajusta velocidad y angulo para ganar.`, 'warn');
}

function sincronizarRango(rango, numerico) {
    rango.addEventListener('input', () => {
        numerico.value = rango.value;
        simular();
    });
    numerico.addEventListener('input', () => {
        rango.value = numerico.value;
        simular();
    });
}

function enlazarEventos() {
    document.addEventListener('pointerdown', iniciarMusica, { once: true });
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', reproducirClick);
    });

    els.btnJugar.addEventListener('click', () => mostrarPantalla('juego'));
    els.btnQueEs.addEventListener('click', () => mostrarPantalla('info'));
    els.btnInfoJugar.addEventListener('click', () => mostrarPantalla('juego'));
    els.btnVolverInicio.addEventListener('click', () => mostrarPantalla('inicio'));
    els.btnMenu.addEventListener('click', () => mostrarPantalla('inicio'));
    els.btnMusica.addEventListener('click', alternarMusica);

    sincronizarRango(els.v0, els.v0Num);
    sincronizarRango(els.angulo, els.anguloNum);
    sincronizarRango(els.objetivo, els.objetivoNum);

    [els.alturaInicial, els.gravedad].forEach(input => input.addEventListener('input', simular));
    els.btnAnimar.addEventListener('click', animar);
    els.btnReiniciar.addEventListener('click', reiniciar);
    els.btnObjetivo.addEventListener('click', nuevoObjetivo);
    els.btnExportar.addEventListener('click', exportarExcel);
    els.btnDesafio.addEventListener('click', activarDesafio);

    document.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => aplicarPreset(btn.dataset.preset));
    });

    document.querySelectorAll('[data-gravity]').forEach(btn => {
        btn.addEventListener('click', () => {
            els.gravedad.value = btn.dataset.gravity;
            document.querySelectorAll('[data-gravity]').forEach(item => item.classList.remove('active'));
            btn.classList.add('active');
            simular();
        });
    });
}

window.addEventListener('load', () => {
    enlazarEventos();
    actualizarMarcador();
    simular();
});
