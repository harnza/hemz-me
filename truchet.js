// Scrolling Truchet band (landing page only).
//
// Each tile carries two quarter-circle arcs centred on opposite corners. With
// the orientation chosen at random per tile, the arcs meet across every tile
// edge, so short strokes read as long continuous curves. The whole band drifts
// left; columns that leave the frame are recycled with fresh tiles on the right,
// which makes the sequence effectively endless without growing the array.
(function () {
  const canvas = document.getElementById("truchet");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const TILE = 44;          // px per tile
  const ROWS = 2;
  const SPEED = 16;         // px per second the band drifts left
  const ACCENT_ODDS = 0.14; // share of tiles drawn in the mint accent

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let cols = [];    // cols[i] = array of ROWS tiles, left to right
  let offset = 0;   // how far the leftmost column has slid out of frame
  let width = 0;
  let need = 0;     // columns required to cover the canvas + 1 spare

  function makeTile() {
    return { o: Math.random() < 0.5 ? 0 : 1, accent: Math.random() < ACCENT_ODDS };
  }
  function makeCol() {
    const col = [];
    for (let r = 0; r < ROWS; r++) col.push(makeTile());
    return col;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    const height = ROWS * TILE;

    // back the canvas at device resolution so the arcs stay crisp
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";

    need = Math.ceil(width / TILE) + 2;
    while (cols.length < need) cols.push(makeCol());
    if (cols.length > need) cols.length = need;
  }

  // two quarter-arcs on opposite corners; stroked separately so the path
  // doesn't draw a connecting line between them
  function drawTile(x, y, tile) {
    const r = TILE / 2;
    ctx.strokeStyle = tile.accent
      ? "rgba(110, 231, 183, 0.55)"   // --accent
      : "rgba(190, 180, 232, 0.34)";  // soft lavender
    ctx.beginPath();
    if (tile.o === 0) {
      ctx.arc(x, y, r, 0, Math.PI / 2);
    } else {
      ctx.arc(x + TILE, y, r, Math.PI / 2, Math.PI);
    }
    ctx.stroke();
    ctx.beginPath();
    if (tile.o === 0) {
      ctx.arc(x + TILE, y + TILE, r, Math.PI, Math.PI * 1.5);
    } else {
      ctx.arc(x, y + TILE, r, Math.PI * 1.5, Math.PI * 2);
    }
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, width, ROWS * TILE);
    for (let c = 0; c < cols.length; c++) {
      const x = c * TILE - offset;
      if (x > width || x + TILE < 0) continue;
      for (let r = 0; r < ROWS; r++) drawTile(x, r * TILE, cols[c][r]);
    }
  }

  let last = 0;
  function frame(now) {
    if (!last) last = now;
    const dt = Math.min((now - last) / 1000, 0.05); // clamp after a tab switch
    last = now;

    offset += SPEED * dt;
    while (offset >= TILE) {       // recycle the column that just left
      offset -= TILE;
      cols.shift();
      cols.push(makeCol());
    }
    draw();
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", function () {
    resize();
    if (still) draw();
  });

  resize();
  if (still) draw();
  else requestAnimationFrame(frame);
})();
