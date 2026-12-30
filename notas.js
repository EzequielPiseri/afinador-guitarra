const NOTAS = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];

function notaDe(frecuencia) {
  const semitonos = 12 * Math.log2(frecuencia/440);       // distancia al La de 440
  const cercana = Math.round(semitonos);    // la nota más próxima
  const cents = Math.round(100 * (semitonos - cercana));    // cuánto le falta o le sobra

  const posicion = (((cercana + 9) % 12) + 12) % 12;
  return { nombre: NOTAS[posicion], cents: cents };
}

