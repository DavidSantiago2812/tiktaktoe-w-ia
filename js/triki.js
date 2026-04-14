const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

let board = Array(9).fill(null);
let current = 'X';
let over = false;
let mode = 'easy';
let scores = { X: 0, O: 0, D: 0 };
let twoPlayer = false;

function svgX() {
  return `<svg viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="10" y1="10" x2="42" y2="42" class="x-mark" stroke-width="5" stroke-linecap="round"/>
    <line x1="42" y1="10" x2="10" y2="42" class="x-mark" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

function svgO() {
  return `<svg viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="26" cy="26" r="16" class="o-mark" stroke-width="5"/>
  </svg>`;
}

function checkWinner(b) {
  for (let [a, c, d] of WINS) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line: [a, c, d] };
  }
  if (b.every(v => v)) return { winner: 'draw' };
  return null;
}

function setMode(m) {
  mode = m;
  twoPlayer = m === '2p';
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-' + m).classList.add('active');
  const lbl = document.getElementById('score-o-cell');
  lbl.innerHTML = (twoPlayer ? 'J2 (O)' : 'IA (O)') + '<span class="score-num" id="score-o">' + scores.O + '</span>';
  reset();
}

function play(i) {
  if (over || board[i]) return;
  board[i] = current;
  const cell = document.getElementById('c' + i);
  cell.innerHTML = current === 'X' ? svgX() : svgO();
  cell.classList.add('filled', 'taken');

  const res = checkWinner(board);
  if (res) { endGame(res); return; }

  current = current === 'X' ? 'O' : 'X';

  if (!twoPlayer && current === 'O') {
    setStatus('ia pensando...');
    over = true;
    setTimeout(() => { over = false; aiMove(); }, 350);
  } else {
    setStatus((twoPlayer ? (current === 'X' ? 'jugador 1' : 'jugador 2') : 'tu turno') + ' — elige una casilla');
  }
}

function aiMove() {
  let idx;
  if (mode === 'hard') {
    idx = minimax(board, 'O').idx;
  } else {
    const empties = board.map((v, i) => v ? null : i).filter(v => v !== null);
    idx = empties[Math.floor(Math.random() * empties.length)];
  }
  play(idx);
}

function minimax(b, player) {
  const res = checkWinner(b);
  if (res) {
    if (res.winner === 'O') return { score: 10 };
    if (res.winner === 'X') return { score: -10 };
    return { score: 0 };
  }
  const empties = b.map((v, i) => v ? null : i).filter(v => v !== null);
  const moves = empties.map(i => {
    const nb = [...b]; nb[i] = player;
    const s = minimax(nb, player === 'O' ? 'X' : 'O').score;
    return { idx: i, score: s };
  });
  return moves.reduce((best, m) =>
    player === 'O' ? (m.score > best.score ? m : best) : (m.score < best.score ? m : best)
  );
}

function endGame(res) {
  over = true;
  if (res.winner === 'draw') {
    scores.D++;
    setStatus('empate — ¡nadie gana!', 'draw');
  } else {
    if (res.line) res.line.forEach(i => document.getElementById('c' + i).classList.add('win-cell'));
    scores[res.winner]++;
    if (!twoPlayer) {
      setStatus(res.winner === 'X' ? '¡ganaste!' : 'ganó la IA...', res.winner === 'X' ? 'win' : 'lose');
    } else {
      setStatus('ganó ' + (res.winner === 'X' ? 'jugador 1' : 'jugador 2') + '!', 'win');
    }
  }
  document.getElementById('score-x').textContent = scores.X;
  document.getElementById('score-o').textContent = scores.O;
  document.getElementById('score-d').textContent = scores.D;
}

function setStatus(msg, cls = '') {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = 'status-msg ' + cls;
}

function reset() {
  board = Array(9).fill(null);
  current = 'X';
  over = false;
  for (let i = 0; i < 9; i++) {
    const c = document.getElementById('c' + i);
    c.innerHTML = '';
    c.className = 'cell';
  }
  setStatus(twoPlayer ? 'jugador 1 — elige una casilla' : 'tu turno — elige una casilla');
}
