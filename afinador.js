const VOLUMEN_MIN = 0.003;   // entre el silencio (0.001) y la cuerda (0.007)
const CUERDAS = [82.41, 110, 146.83, 196, 246.94, 329.63];   // de la sexta a la primera

const boton = document.getElementById("empezar");
const textoNota = document.getElementById("nota");
const textoEstado = document.getElementById("estado");
const textoDetalle = document.getElementById("detalle");
const aguja = document.getElementById("aguja");
const cuerdas = document.querySelectorAll("#cuerdas li");

let analizador;
let muestras;
let ultimas = [];   // últimas frecuencias, para que la aguja no tiemble

// Marcas del medidor: de -50 a +50 cents, cada 10
for (let c = -50; c <= 50; c += 10) {
  const largo = c % 50 === 0 ? 104 : 94;
  document.getElementById("marcas").innerHTML +=
    `<line x1="300" y1="78" x2="300" y2="${largo}" transform="rotate(${c * 0.9} 300 360)" />`;
}

async function empezar() {
  try {
    const microfono = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });

    const audio = new AudioContext();
    analizador = audio.createAnalyser();
    analizador.fftSize = 4096;
    muestras = new Float32Array(analizador.fftSize);
        // Deja pasar solo los graves: los armónicos agudos confunden al detector
    const filtro = audio.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 400;
    audio.createMediaStreamSource(microfono).connect(filtro);
    filtro.connect(analizador);

    boton.hidden = true;
    textoEstado.textContent = "Tocá una cuerda";
    escuchar();
  } catch (error) {
    textoEstado.textContent = "No pude usar el micrófono. Revisá el permiso del navegador.";
  }
}

function volumenDe(muestras) {
  let suma = 0;
  for (const m of muestras) {
    suma += m * m;
  }
  return Math.sqrt(suma / muestras.length);
}

function mediana(valores) {
  const orden = [...valores].sort((a, b) => a - b);
  return orden[Math.floor(orden.length / 2)];
}

function cuerdaMasCercana(frecuencia) {
  const distancias = CUERDAS.map((c) => Math.abs(Math.log2(frecuencia / c)));
  return distancias.indexOf(Math.min(...distancias));
}

function mostrar(frecuencia) {
  const { nombre, cents } = notaDe(frecuencia);
  const cual = cuerdaMasCercana(frecuencia);

  textoNota.textContent = nombre;
  textoEstado.textContent = estadoDe(cents);
  textoDetalle.textContent = `${cents > 0 ? "+" : ""}${cents} cents, ${frecuencia.toFixed(1)} Hz`;
  aguja.style.transform = `rotate(${cents * 0.9}deg)`;
  document.body.classList.toggle("afinada", Math.abs(cents) <= 3);
  cuerdas.forEach((c, i) => c.classList.toggle("activa", i === cual));
}

function escuchar() {
  analizador.getFloatTimeDomainData(muestras);

  if (volumenDe(muestras) > VOLUMEN_MIN) {
    const frecuencia = detectarFrecuencia(muestras, analizador.context.sampleRate);
    if (frecuencia) {
      ultimas = [...ultimas, frecuencia].slice(-9);
      mostrar(mediana(ultimas));
    }
  } else {
    ultimas = [];
  }
  requestAnimationFrame(escuchar);
}

boton.addEventListener("click", empezar);
