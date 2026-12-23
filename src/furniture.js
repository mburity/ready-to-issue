// Divisões e mobília ilustrativas de cada unidade, em caixas simples.
// Coordenadas locais: u ao longo da fachada (0..w), v do corredor (0) até a janela (d), z a partir do piso.
export function furnish(type, w, d) {
  const boxes = [], walls = [];
  const box = (mat, u0, v0, u1, v1, h, z = 0) => {
    if (u1 - u0 > 0.05 && v1 - v0 > 0.05) boxes.push({ mat, u0, v0, u1, v1, z0: z, z1: z + h });
  };
  // parede com vão de porta opcional [início, largura]
  const wallU = (v, u0, u1, door) => cut(u0, u1, door, (a, b) => walls.push([a, v - 0.2, b, v + 0.2]));
  const wallV = (u, v0, v1, door) => cut(v0, v1, door, (a, b) => walls.push([u - 0.2, a, u + 0.2, b]));
  const cut = (a, b, door, add) => {
    if (!door) return add(a, b);
    if (door[0] > a) add(a, door[0]);
    if (door[0] + door[1] < b) add(door[0] + door[1], b);
  };

  const bed = (u, v, bw) => {            // cabeceira do lado do corredor
    box('wood', u, v, u + bw, v + 0.4, 3);
    box('fabric', u, v + 0.4, u + bw, v + 6.9, 1.4);
    box('white', u + 0.15, v + 0.5, u + bw - 0.15, v + 6.8, 0.6, 1.4);
    box('accent', u + 0.1, v + 3, u + bw - 0.1, v + 6.85, 0.14, 2);
    box('white', u + 0.4, v + 0.7, u + bw / 2 - 0.2, v + 2.1, 0.4, 2);
    box('white', u + bw / 2 + 0.2, v + 0.7, u + bw - 0.4, v + 2.1, 0.4, 2);
  };
  const bath = (u0, v0, u1, v1, doorRight) => {
    wallU(v1, u0, u1);
    if (doorRight) wallV(u1, v0, v1, [v1 - 3.4, 2.7]); else wallV(u0, v0, v1, [v1 - 3.4, 2.7]);
    box('tile', u0, v0, u1, v1, 0.06);
    const s = doorRight ? 1 : -1, at = doorRight ? u0 : u1;
    const side = (a, b) => (s > 0 ? [at + a, at + b] : [at - b, at - a]);
    const put = (mat, a, b, y0, y1, h, z) => { const [p, q] = side(a, b); box(mat, p, y0, q, y1, h, z); };
    put('white', 0.3, 4.9, v0 + 0.3, v0 + 2.8, 1.7);                    // banheira
    put('water', 0.7, 4.5, v0 + 0.7, v0 + 2.4, 0.05, 1.7);
    put('white', 0.3, 2.4, v0 + 3.4, v0 + 4.8, 1.4);                    // vaso
    put('white', 0.3, 0.9, v0 + 3.3, v0 + 4.9, 2.6);
    put('wood', 0.3, 1.9, v0 + 5.4, v1 - 0.5, 2.6);                     // pia
    put('white', 0.25, 1.95, v0 + 5.35, v1 - 0.45, 0.2, 2.6);
  };
  const kitchen = (u1, v0, v1) => {
    box('cabinet', u1 - 2.2, v0, u1 - 0.2, v1, 2.8);
    box('white', u1 - 2.3, v0, u1 - 0.2, v1, 0.18, 2.8);
    box('metal', u1 - 2.4, v0, u1 - 0.2, v0 + 2.7, 4.3);                // geladeira
    box('dark', u1 - 1.9, v0 + 4, u1 - 0.6, v0 + 5.6, 0.06, 2.98);      // cooktop
    box('metal', u1 - 1.8, v1 - 2.2, u1 - 0.7, v1 - 0.7, 0.06, 2.98);   // cuba
  };
  const sofa = (u1, v0, len) => {        // encostado na parede da direita
    box('sofa', u1 - 3, v0, u1 - 0.3, v0 + len, 1.3);
    box('sofa', u1 - 1.1, v0, u1 - 0.3, v0 + len, 2.6);
    box('sofa', u1 - 3, v0, u1 - 0.3, v0 + 0.6, 1.9);
    box('sofa', u1 - 3, v0 + len - 0.6, u1 - 0.3, v0 + len, 1.9);
  };
  const table = (u, v, s = 2.8) => {
    box('wood', u, v, u + s, v + s, 0.16, 2.3);
    box('wood', u + s / 2 - 0.25, v + s / 2 - 0.25, u + s / 2 + 0.25, v + s / 2 + 0.25, 2.3);
    const c = u + s / 2 - 0.7;
    for (const y of [v - 1.5, v + s + 0.1]) box('fabric', c, y, c + 1.4, y + 1.4, 1.5);
  };
  const wardrobe = (u0, v0, u1, v1) => box('cabinet', u0, v0, u1, v1, 4.4);

  const bd = Math.min(13, d - 10);       // profundidade do quarto
  if (type === 'st') {
    bath(0, 0, 5.8, 8.5, true);
    kitchen(w, 1, 9.5);
    wardrobe(0.3, 8.9, 2.3, Math.min(13, d - 8.4));
    bed(0.4, d - 8.2, 4.7);
    box('rug', w - 7.2, d - 8.6, w - 0.6, d - 1.4, 0.05);
    sofa(w, d - 8, 6);
    if (w > 14.5) box('wood', w - 5.6, d - 6.4, w - 4, d - 3.6, 1.2);
    if (d > 20) table(w - 5, 11.2, 2.4);
  } else if (type === 'b1') {
    const bw = Math.min(12, Math.max(9.4, w * 0.45));
    bath(0, 0, 6, 8.8, true);
    wallU(d - bd, 0, bw, [bw - 3.4, 2.7]);
    wallV(bw, d - bd, d);
    bed(bw / 2 - 2.5, d - bd + 0.4, 5);
    wardrobe(0.3, d - 3.4, 2.2, d - 0.4);
    living(bw);
  } else {
    const bw = Math.min(11.5, Math.max(8.8, (w - 9) / 2 - 0.4));
    bath(0, 0, 6, 8.8, true);
    if (w > 30) bath(w - 6, 0, w, 8.8, false);
    for (const [a, b, door] of [[0, bw, bw - 3.4], [w - bw, w, w - bw + 0.7]]) {
      wallU(d - bd, a, b, [door, 2.7]);
      wallV(a ? a : b, d - bd, d);
      bed((a + b) / 2 - 2.5, d - bd + 0.4, 5);
      if (a) wardrobe(b - 2.2, d - 3.4, b - 0.3, d - 0.4); else wardrobe(0.3, d - 3.4, 2.2, d - 0.4);
    }
    const right = w - bw;
    box('rug', bw + 0.8, d - 9.6, right - 0.8, d - 1.4, 0.05);
    sofa(right, d - 9, 7);
    box('wood', bw + 0.4, d - 7.6, bw + 1.6, d - 3.6, 1.6);
    if (w > 30) { kitchen(w - 6.4, 1, 9); table(w / 2 - 5.2, d - bd - 6, 3); } else { kitchen(w, 1, 10.5); table(w / 2 - 1, 5.5, 3); }
  }
  function living(from) {
    kitchen(w, 1, 10);
    box('rug', from + 1, d - 9.6, w - 0.8, d - 1.4, 0.05);
    sofa(w, d - 9, 7);
    if (w - from > 7) box('wood', w - 5.6, d - 7, w - 4.2, d - 4, 1.2);
    table(Math.min(w - 6.4, from + 1.5), Math.max(4, d - bd - 4.6), 2.6);
  }
  return { boxes, walls };
}

/** Converte um retângulo local para o sistema do prédio. */
export function toBuilding(unit, u0, v0, u1, v1) {
  switch (unit.side) {
    case 'N': return [unit.x0 + u0, unit.y0 + v0, unit.x0 + u1, unit.y0 + v1];
    case 'S': return [unit.x0 + u0, unit.y1 - v1, unit.x0 + u1, unit.y1 - v0];
    case 'E': return [unit.x0 + v0, unit.y0 + u0, unit.x0 + v1, unit.y0 + u1];
    default: return [unit.x1 - v1, unit.y0 + u0, unit.x1 - v0, unit.y0 + u1];
  }
}
export function unitSize(unit) {
  const dx = unit.x1 - unit.x0, dy = unit.y1 - unit.y0;
  return unit.side === 'N' || unit.side === 'S' ? [dx, dy] : [dy, dx];
}
