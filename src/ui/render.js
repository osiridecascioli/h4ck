import { COLORS, FONT, CANVAS, LAYOUT, TIMING } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { getDetectionMax } from '../systems/upgrades.js';
import { getMemorizeTime } from '../game.js';
import { renderAdmin } from './admin-panel.js';
import { renderSkillTree } from './skill-tree.js';

const L = LAYOUT;

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Render completo — schermo unico, left + right. */
export function render(state, ctx) {
  const W = CANVAS.width;
  const H = CANVAS.height;

  ctx.save();
  if (state.shakeTime > 0) {
    const i = (state.shakeTime / TIMING.shakeDecay) * 6;
    ctx.translate((Math.random() - 0.5) * i * 2, (Math.random() - 0.5) * i * 2);
  }

  // Flash overlay
  if (state.flash) {
    const a = state.flash.time / TIMING.flashDuration * 0.12;
    ctx.fillStyle = state.flash.color === 'green'
      ? `rgba(0,255,65,${a})` : `rgba(255,0,64,${a})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Sfondo
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  // Divider
  ctx.fillStyle = COLORS.grayDark;
  ctx.fillRect(L.dividerX - 1, 0, 2, H);

  drawLeft(state, ctx, H);
  drawRight(state, ctx, H);
  drawEffects(state, ctx);

  if (state.showDayEnd) drawDayEndOverlay(state, ctx, W, H);
  if (state.showSkillTree) renderSkillTree(state, ctx);
  if (state.gameOver) drawGameOver(state, ctx, W, H);

  renderAdmin(state, ctx);

  ctx.restore();
}

// --- LEFT PANEL ---

function drawLeft(state, ctx, H) {
  const x0 = 15;
  const w = L.leftW - 30;

  // Day header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(18);
  ctx.textAlign = 'center';
  ctx.fillText(`DAY ${state.day}`, L.leftW / 2, 35);

  // Money
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(22);
  ctx.textAlign = 'left';
  ctx.fillText(`$${state.money}`, x0, 70);

  // Actions — quadratini pieni/vuoti
  ctx.font = FONT.bold(11);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.grayLight;
  ctx.fillText('ACT', L.leftW - 15, 60);
  const blockSize = 14;
  const blockGap = 4;
  const totalBlocksW = state.actionsPerDay * (blockSize + blockGap) - blockGap;
  const blocksX = L.leftW - 15 - totalBlocksW;
  for (let i = 0; i < state.actionsPerDay; i++) {
    const bx = blocksX + i * (blockSize + blockGap);
    const by = 65;
    ctx.fillStyle = i < state.actionsLeft ? COLORS.cyan : COLORS.grayDark;
    ctx.fillRect(bx, by, blockSize, blockSize);
  }

  // Detection bar
  const detMax = getDetectionMax(state.upgrades);
  const detPct = state.detection / detMax;
  const detColor = detPct > 0.7 ? COLORS.magenta : detPct > 0.4 ? COLORS.yellow : COLORS.cyan;
  ctx.fillStyle = detColor;
  ctx.font = FONT.bold(12);
  ctx.textAlign = 'left';
  ctx.fillText('DET', x0, 93);
  const detBarX = x0 + 32;
  const detBarW = 80;
  const detBarH = 10;
  const detBarY = 84;
  ctx.fillStyle = COLORS.grayDark;
  ctx.fillRect(detBarX, detBarY, detBarW, detBarH);
  ctx.fillStyle = detColor;
  ctx.fillRect(detBarX, detBarY, detBarW * detPct, detBarH);
  ctx.fillStyle = detColor;
  ctx.font = FONT.bold(12);
  ctx.fillText(`${state.detection}/${detMax}`, detBarX + detBarW + 5, 94);

  // Combo
  if (state.combo > 0) {
    ctx.fillStyle = COLORS.yellow;
    ctx.font = FONT.bold(13);
    ctx.textAlign = 'right';
    ctx.fillText(`COMBO ×${state.combo}`, L.leftW - 15, 93);
  }

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, 108);
  ctx.lineTo(L.leftW - 15, 108);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.textAlign = 'center';
  ctx.fillText('TARGETS [1-4]', L.leftW / 2, 125);

  // Target cards (scrollable)
  const cardH = 50;
  const gap = 6;
  const startY = 138;
  const clipBottom = 455;
  const scrollBarW = 6;
  const cardW = w - scrollBarW - 4; // spazio per scrollbar a destra
  const totalContentH = state.targets.length * (cardH + gap) - gap;
  const maxScroll = Math.max(0, totalContentH - (clipBottom - startY));
  state.targetScroll = Math.min(state.targetScroll, maxScroll);
  const scroll = state.targetScroll;

  // Clip region per le card
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0 - 2, startY - 2, w + 4, clipBottom - startY + 4);
  ctx.clip();

  state.targetBoxes = [];

  for (let i = 0; i < state.targets.length; i++) {
    const t = state.targets[i];
    const y = startY + i * (cardH + gap) - scroll;
    const isActive = state.hack && state.hack.targetIndex === i;
    const st = t.status || 'available';
    const selectable = (st === 'available' || st === 'skipped') && st !== 'auto-hacked';
    const canClick = !state.hack && state.actionsLeft > 0 && selectable;
    const box = { x: x0, y, w: cardW, h: cardH };
    const hovered = canClick && isHovered(state, box);

    // Background per stato
    let bgColor = COLORS.bgLight;
    let borderColor = COLORS.grayDark;
    if (isActive) {
      bgColor = 'rgba(0,229,255,0.08)';
      borderColor = COLORS.cyan;
    } else if (st === 'hacked' || st === 'auto-hacked') {
      bgColor = 'rgba(0,255,65,0.06)';
      borderColor = COLORS.greenDim;
    } else if (st === 'failed') {
      bgColor = 'rgba(255,0,64,0.06)';
      borderColor = 'rgba(255,0,64,0.3)';
    } else if (st === 'skipped') {
      bgColor = COLORS.bg;
      borderColor = COLORS.grayLight;
    } else if (hovered) {
      bgColor = 'rgba(0,229,255,0.04)';
      borderColor = COLORS.cyan;
    }

    ctx.fillStyle = bgColor;
    roundRect(ctx, x0, y, cardW, cardH, 4);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = isActive ? 2 : hovered ? 1.5 : 1;
    roundRect(ctx, x0, y, cardW, cardH, 4);
    ctx.stroke();

    // Number key hint + Name (stessa riga)
    ctx.fillStyle = isActive ? COLORS.cyan : selectable ? COLORS.gray : COLORS.grayDark;
    ctx.font = FONT.bold(11);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, x0 + 8, y + 16);

    const nameColor = (st === 'hacked' || st === 'auto-hacked') ? COLORS.greenDim
      : st === 'failed' ? COLORS.magenta
      : st === 'skipped' ? COLORS.gray
      : (canClick || isActive) ? COLORS.white : COLORS.gray;
    ctx.fillStyle = nameColor;
    ctx.font = FONT.bold(12);
    ctx.fillText(t.name, x0 + 24, y + 16);

    // Variant + tier + cost + status (seconda riga)
    const varLabel = t.variant ? t.variant.label : 'MAIL';
    const tier = t.variant ? t.variant.tier : 1;
    const actCost = t.variant ? (t.variant.actionCost || 1) : 1;
    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(9);
    let line2 = `T${tier} ${varLabel} • ${actCost} ACT`;
    if (st === 'auto-hacked') line2 += `  ⚡AUTO +$${t.autoReward || 0}`;
    else if (st === 'hacked') line2 += '  DONE';
    else if (st === 'failed') line2 += '  DETECTED';
    else if (st === 'skipped') line2 += '  SKIPPED';
    ctx.fillText(line2, x0 + 24, y + 32);

    // Status color for second line badge
    if (st === 'auto-hacked' || st === 'hacked') {
      ctx.fillStyle = COLORS.greenDim;
    } else if (st === 'failed') {
      ctx.fillStyle = COLORS.magenta;
    }

    // Reward
    ctx.fillStyle = (st === 'hacked' || st === 'auto-hacked') ? COLORS.greenDim
      : st === 'failed' ? COLORS.grayDark
      : COLORS.green;
    ctx.font = FONT.bold(14);
    ctx.textAlign = 'right';
    ctx.fillText(`$${t.reward}`, x0 + cardW - 8, y + 26);

    // Solo registra hitbox se visibile nell'area clip
    if (y + cardH > startY && y < clipBottom) {
      state.targetBoxes.push({ x: x0, y, w: cardW, h: cardH, index: i });
    }
  }

  ctx.restore();

  // Scroll indicator (fuori dal clip, a destra delle card)
  state.scrollBarThumb = null;
  state.scrollBarTrack = null;
  if (maxScroll > 0) {
    const trackX = x0 + cardW + 3;
    const trackH = clipBottom - startY;
    const thumbH = Math.max(20, trackH * (trackH / totalContentH));
    const thumbY = startY + (scroll / maxScroll) * (trackH - thumbH);
    const thumbHovered = isHovered(state, { x: trackX, y: thumbY, w: scrollBarW, h: thumbH });
    ctx.fillStyle = thumbHovered ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.15)';
    roundRect(ctx, trackX, thumbY, scrollBarW, thumbH, 3);
    ctx.fill();
    state.scrollBarThumb = { x: trackX, y: thumbY, w: scrollBarW, h: thumbH };
    state.scrollBarTrack = { trackH, thumbH, maxScroll };
  }

  // Rig status
  drawRig(state, ctx, x0, w);

  // End day button
  state.buttons.endDay = null;
  if (!state.hack && state.actionsLeft > 0 && state.actionsLeft < state.actionsPerDay) {
    const btnY = H - 50;
    ctx.fillStyle = COLORS.bgLight;
    roundRect(ctx, x0, btnY, w, 35, 4);
    ctx.fill();
    ctx.strokeStyle = COLORS.grayDark;
    ctx.lineWidth = 1;
    roundRect(ctx, x0, btnY, w, 35, 4);
    ctx.stroke();
    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(12);
    ctx.textAlign = 'center';
    ctx.fillText('[ END DAY ]', L.leftW / 2, btnY + 22);
    state.buttons.endDay = { x: x0, y: btnY, w, h: 35 };
  }
}

// --- RIG STATUS ---

function drawRig(state, ctx, x0, w) {
  const y = 460;

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x0 + w, y);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.bold(11);
  ctx.textAlign = 'center';
  ctx.fillText('RIG [TAB] upgrades', L.leftW / 2, y + 16);

  // Count upgrades owned
  const count = state.upgrades.size;
  const dots = [];
  for (let i = 0; i < 19; i++) {
    dots.push(i < count ? '█' : '░');
  }
  ctx.fillStyle = count > 12 ? COLORS.cyan : count > 6 ? COLORS.green : COLORS.grayLight;
  ctx.font = FONT.size(9);
  ctx.fillText(dots.join(' '), L.leftW / 2, y + 32);
}

// --- RIGHT PANEL ---

function drawRight(state, ctx, H) {
  const cx = L.rightX + L.rightW / 2;
  const h = state.hack;

  if (!h) {
    // Idle — cursore lampeggiante
    const msgs = [
      'Awaiting target selection...',
      'Ready for breach.',
      'Standing by.',
    ];
    const msgIdx = state.day % msgs.length;
    const blink = Math.floor(performance.now() / 530) % 2 === 0;
    const cursor = blink ? '█' : ' ';

    ctx.fillStyle = COLORS.grayDark;
    ctx.font = FONT.size(14);
    ctx.textAlign = 'center';
    ctx.fillText(`> ${msgs[msgIdx]}${cursor}`, cx, H / 2 - 10);

    ctx.fillStyle = COLORS.gray;
    ctx.font = FONT.size(11);
    ctx.fillText('[1-4] select target', cx, H / 2 + 20);

    state.optionBoxes = [];
    state.upgradeBoxes = [];
    return;
  }

  const { round, feedback, target } = h;

  // Target name
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'center';
  ctx.fillText(`HACKING: ${target.name}`, cx, 35);

  // Reward
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'left';
  ctx.fillText(`$${target.reward}`, L.rightX + 15, 35);

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(L.rightX + 15, 50);
  ctx.lineTo(L.rightX + L.rightW - 15, 50);
  ctx.stroke();

  if (h.phase === 'memorize') {
    // Fase memorizzazione — mostra pattern + timer
    ctx.fillStyle = COLORS.cyan;
    ctx.font = FONT.bold(14);
    ctx.textAlign = 'center';
    ctx.fillText('[ MEMORIZE ]', cx, 85);

    ctx.fillStyle = COLORS.white;
    ctx.font = FONT.bold(34);
    ctx.fillText(round.key.join('  '), cx, 140);

    // Timer bar
    const barW = 200;
    const barH = 4;
    const barX = cx - barW / 2;
    const barY = 170;
    const totalTime = getMemorizeTime(state);
    const pct = Math.max(0, h.memorizeTimer / totalTime);
    ctx.fillStyle = COLORS.grayDark;
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = pct > 0.3 ? COLORS.cyan : COLORS.magenta;
    ctx.fillRect(barX, barY, barW * pct, barH);

    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(11);
    ctx.fillText(`${Math.ceil(h.memorizeTimer / 1000)}s`, cx, barY + 20);

    ctx.fillStyle = COLORS.gray;
    ctx.font = FONT.size(10);
    ctx.fillText('[SPACE] skip timer', cx, barY + 38);

    state.optionBoxes = [];
    state.buttons.skip = null;
    return;
  }

  // Fase scelta — pattern nascosto
  ctx.fillStyle = COLORS.grayDark;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'center';
  ctx.fillText('[ KEY HIDDEN ]', cx, 85);

  // Pattern offuscato
  const hidden = round.key.map(() => '?').join('  ');
  ctx.fillStyle = COLORS.grayDark;
  ctx.font = FONT.bold(34);
  ctx.fillText(hidden, cx, 140);

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(cx - 120, 165);
  ctx.lineTo(cx + 120, 165);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText('MATCH PATTERN [1-3]', cx, 185);

  // Options
  const optW = 240;
  const optH = 60;
  const gap = 14;
  const startY = 205;
  state.optionBoxes = [];

  const markedWrong = h.markedWrong || new Set();
  const hiddenOpts = h.hiddenOptions || new Set();
  let visibleIdx = 0;

  for (let i = 0; i < round.options.length; i++) {
    // Exploit v2: opzione nascosta
    if (hiddenOpts.has(i)) continue;

    const x = cx - optW / 2;
    const y = startY + visibleIdx * (optH + gap);
    visibleIdx++;

    const isMarked = markedWrong.has(i);
    const optBox = { x, y, w: optW, h: optH };
    const optHover = !feedback && !isMarked && isHovered(state, optBox);

    let bg = isMarked ? 'rgba(255,0,64,0.04)'
      : optHover ? 'rgba(0,229,255,0.04)' : COLORS.bgLight;
    let border = isMarked ? 'rgba(255,0,64,0.25)'
      : optHover ? COLORS.cyan : COLORS.grayDark;
    let txt = isMarked ? COLORS.grayDark : COLORS.white;

    if (feedback && feedback.index === i) {
      if (feedback.type === 'correct') {
        bg = 'rgba(0,255,65,0.15)';
        border = COLORS.green;
        txt = COLORS.green;
      } else {
        bg = 'rgba(255,0,64,0.15)';
        border = COLORS.magenta;
        txt = COLORS.magenta;
      }
    } else if (feedback && feedback.type === 'wrong' && i === round.correctIndex) {
      border = COLORS.greenDim;
      txt = COLORS.greenDim;
    }

    ctx.fillStyle = bg;
    roundRect(ctx, x, y, optW, optH, 4);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, optW, optH, 4);
    ctx.stroke();

    // Marked badge
    if (isMarked && !feedback) {
      ctx.fillStyle = COLORS.magenta;
      ctx.font = FONT.bold(9);
      ctx.textAlign = 'right';
      ctx.fillText('✗ WRONG', x + optW - 10, y + 14);
    }

    // Key hint
    ctx.fillStyle = COLORS.gray;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, x + 12, y + optH / 2 + 4);

    // Pattern
    ctx.fillStyle = txt;
    ctx.font = FONT.bold(26);
    ctx.textAlign = 'center';
    ctx.fillText(round.options[i].join('  '), cx + 8, y + optH / 2 + 8);

    state.optionBoxes.push({ x, y, w: optW, h: optH, index: i });
  }

  // Skip button
  if (!feedback) {
    const skipW = 120;
    const skipH = 32;
    const skipX = cx - skipW / 2;
    const skipY = startY + round.options.length * (optH + gap) + 10;
    const skipBox = { x: skipX, y: skipY, w: skipW, h: skipH };
    const skipHover = isHovered(state, skipBox);

    ctx.fillStyle = skipHover ? 'rgba(136,136,136,0.1)' : 'transparent';
    roundRect(ctx, skipX, skipY, skipW, skipH, 4);
    ctx.fill();
    ctx.strokeStyle = COLORS.gray;
    ctx.lineWidth = 1;
    roundRect(ctx, skipX, skipY, skipW, skipH, 4);
    ctx.stroke();

    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(12);
    ctx.textAlign = 'center';
    ctx.fillText('SKIP [S]', cx, skipY + skipH / 2 + 4);

    state.buttons.skip = skipBox;
  } else {
    state.buttons.skip = null;
  }
}

// --- EFFECTS ---

function drawEffects(state, ctx) {
  for (const e of state.effects) {
    ctx.globalAlpha = e.alpha;
    ctx.fillStyle = COLORS[e.color] || e.color;
    ctx.font = FONT.bold(22);
    ctx.textAlign = 'center';
    ctx.fillText(e.text, e.x, e.y);
  }
  ctx.globalAlpha = 1;
}

// --- DAY END OVERLAY ---

function drawDayEndOverlay(state, ctx, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.80)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;

  // Header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(24);
  ctx.textAlign = 'center';
  ctx.fillText(`— END OF DAY ${state.day} —`, cx, H / 2 - 60);

  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(20);
  ctx.fillText(`$${state.money}`, cx, H / 2 - 25);

  // Detection warning
  const detMax = getDetectionMax(state.upgrades);
  ctx.fillStyle = state.detection > detMax * 0.6 ? COLORS.magenta : COLORS.grayLight;
  ctx.font = FONT.size(13);
  ctx.fillText(`Detection: ${state.detection}/${detMax} (+1 tomorrow)`, cx, H / 2 + 10);

  // Skill tree button
  const stBtnW = 190;
  const stBtnH = 36;
  const stBtnX = cx - stBtnW / 2;
  const stBtnY = H / 2 + 20;
  const stBtn = { x: stBtnX, y: stBtnY, w: stBtnW, h: stBtnH };
  const stBtnHover = isHovered(state, stBtn);

  ctx.fillStyle = stBtnHover ? 'rgba(136,136,136,0.1)' : 'transparent';
  roundRect(ctx, stBtnX, stBtnY, stBtnW, stBtnH, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.grayLight;
  ctx.lineWidth = 1;
  roundRect(ctx, stBtnX, stBtnY, stBtnW, stBtnH, 4);
  ctx.stroke();

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(12);
  ctx.fillText('SKILL TREE [TAB]', cx, stBtnY + stBtnH / 2 + 4);

  state.buttons.dayEndSkillTree = stBtn;

  // Next day button
  const btnW = 230;
  const btnH = 48;
  const btnX = cx - btnW / 2;
  const btnY = H / 2 + 75;

  const dayBtn = { x: btnX, y: btnY, w: btnW, h: btnH };
  const dayBtnHover = isHovered(state, dayBtn);

  ctx.fillStyle = dayBtnHover ? 'rgba(0,229,255,0.1)' : COLORS.bgLight;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 2;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.stroke();

  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(16);
  ctx.textAlign = 'center';
  ctx.fillText(`[ DAY ${state.day + 1} ]`, cx, btnY + btnH / 2 + 5);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText('press ENTER', cx, btnY + btnH + 22);

  state.buttons.nextDay = dayBtn;
}

// --- GAME OVER ---

function drawGameOver(state, ctx, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.92)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;
  ctx.fillStyle = COLORS.magenta;
  ctx.font = FONT.bold(32);
  ctx.textAlign = 'center';
  ctx.fillText('DETECTED', cx, H / 2 - 30);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.fillText('Detection reached maximum. Game over.', cx, H / 2 + 10);

  ctx.fillStyle = COLORS.gray;
  ctx.font = FONT.size(12);
  ctx.fillText(`Day ${state.day} — $${state.money} earned`, cx, H / 2 + 40);
  ctx.fillText('Refresh to restart', cx, H / 2 + 65);
}
