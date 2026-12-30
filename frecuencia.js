const FRECUENCIA_MIN = 70;    // un poco más grave que la sexta cuerda (82 Hz)
const FRECUENCIA_MAX = 400;   // un poco más aguda que la primera (330 Hz)

// Qué tan parecida es la onda a sí misma, corrida "retraso" muestras (1 = idéntica)
function parecido(muestras, retraso) {
  let suma = 0;
  let energiaA = 0;
  let energiaB = 0;

  for (let i = 0; i < muestras.length - retraso; i++) {
    const a = muestras[i];
    const b = muestras[i + retraso];
    suma += a * b;
    energiaA += a * a;
    energiaB += b * b;
  }
  return suma / Math.sqrt(energiaA * energiaB);
}

function detectarFrecuencia(muestras, muestrasPorSegundo) {
  const desde = Math.floor(muestrasPorSegundo / FRECUENCIA_MAX);
  const hasta = Math.ceil(muestrasPorSegundo / FRECUENCIA_MIN);

  const p = [];
  let maximo = 0;
  for (let retraso = desde; retraso <= hasta; retraso++) {
    p[retraso] = parecido(muestras, retraso);
    maximo = Math.max(maximo, p[retraso]);
  }
  if (maximo < 0.8) return null;   // no se repite: es ruido, no una nota

  // El primer pico casi tan alto como el máximo es una vuelta completa de la onda
  for (let r = desde + 1; r < hasta; r++) {
    if (p[r] > 0.9 * maximo && p[r] >= p[r - 1] && p[r] >= p[r + 1]) {
      // Ajuste fino: el pico real cae entre dos muestras
      const ajuste = (p[r - 1] - p[r + 1]) / (2 * (p[r - 1] - 2 * p[r] + p[r + 1]));
      return muestrasPorSegundo / (r + ajuste);
    }
  }
  return null;
}