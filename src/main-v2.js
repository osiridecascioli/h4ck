/**
 * Entry point for v2 (incremental version).
 * Loaded when ?v=2 is in the URL.
 * TODO: implement incremental game loop here.
 */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 720;

const loader = document.getElementById('loader');
if (loader) loader.style.display = 'none';

ctx.fillStyle = '#000';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#0f0';
ctx.font = '24px monospace';
ctx.textAlign = 'center';
ctx.fillText('HACK_RIG v2 — incremental mode', canvas.width / 2, canvas.height / 2 - 20);
ctx.font = '14px monospace';
ctx.fillStyle = '#0a0';
ctx.fillText('coming soon...', canvas.width / 2, canvas.height / 2 + 20);
