function estadoDe(cents) {
  if (Math.abs(cents) <= 3) return "Afinada";
  if (cents < 0) return "Tensá la cuerda";
  return "Aflojá la cuerda";
}