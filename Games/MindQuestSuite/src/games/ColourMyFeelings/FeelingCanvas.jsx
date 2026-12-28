import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Brush,
  Highlighter,
  Sparkles,
  Circle,
  Heart,
  Star,
  Minus,
  Square,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Palette,
  Download,
} from 'lucide-react';
import { COLOUR_CONFIG } from './colourTranslations';

function mixHexColors(hexA, hexB) {
  const parse = (h) => {
    const clean = h.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const toHex = (n) => Math.round(n).toString(16).padStart(2, '0');
  return `#${toHex((r1 + r2) / 2)}${toHex((g1 + g2) / 2)}${toHex((b1 + b2) / 2)}`;
}

function drawHeart(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.45);
  ctx.bezierCurveTo(x + r * 1.1, y - r * 0.2, x + r * 0.85, y - r * 1.15, x, y - r * 0.35);
  ctx.bezierCurveTo(x - r * 0.85, y - r * 1.15, x - r * 1.1, y - r * 0.2, x, y + r * 0.45);
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, cx, cy, outerR, color) {
  const innerR = outerR * 0.46;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Reusable HTML5 Drawing Canvas Component for Colour My Feelings.
 * Supports freehand brush, soft marker, pastel chalk spray, shapes,
 * eraser, colour mixer, canvas background tints, undo/redo, clear, & PNG export.
 */
export default function FeelingCanvas({ t, onSnapshot, initialDataUrl = null, canvasKey = 'default' }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const startPtRef = useRef(null);
  const lastPtRef = useRef(null);
  const preShapeRef = useRef(null);

  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState(COLOUR_CONFIG.paletteSwatches[0]);
  const [size, setSize] = useState(14);
  const [bgHex, setBgHex] = useState(COLOUR_CONFIG.canvasBgs[0].hex);
  const [mixA, setMixA] = useState('#f6b49d');
  const [mixB, setMixB] = useState('#9ecff0');
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);

  const mixedHex = mixHexColors(mixA, mixB);

  const pushSnapshot = useCallback(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const url = cvs.toDataURL('image/png');
    setHistory((prev) => {
      const sliced = prev.slice(0, histIdx + 1);
      const next = [...sliced, url].slice(-25);
      setHistIdx(next.length - 1);
      return next;
    });
    if (typeof onSnapshot === 'function') onSnapshot(url);
  }, [histIdx, onSnapshot]);

  const fillBackground = useCallback((hex) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    ctx.restore();
  }, []);

  // Initialize canvas once per canvasKey
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    fillBackground(COLOUR_CONFIG.canvasBgs[0].hex);
    setBgHex(COLOUR_CONFIG.canvasBgs[0].hex);

    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, cvs.width, cvs.height);
        const snap = cvs.toDataURL('image/png');
        setHistory([snap]);
        setHistIdx(0);
      };
      img.src = initialDataUrl;
    } else {
      const snap = cvs.toDataURL('image/png');
      setHistory([snap]);
      setHistIdx(0);
      if (typeof onSnapshot === 'function') onSnapshot(snap);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasKey]);

  const restoreFromUrl = (url) => {
    const cvs = canvasRef.current;
    if (!cvs || !url) return;
    const ctx = cvs.getContext('2d');
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.drawImage(img, 0, 0, cvs.width, cvs.height);
      if (typeof onSnapshot === 'function') onSnapshot(url);
    };
    img.src = url;
  };

  const handleUndo = () => {
    if (histIdx <= 0) return;
    const nextIdx = histIdx - 1;
    setHistIdx(nextIdx);
    restoreFromUrl(history[nextIdx]);
  };

  const handleRedo = () => {
    if (histIdx >= history.length - 1) return;
    const nextIdx = histIdx + 1;
    setHistIdx(nextIdx);
    restoreFromUrl(history[nextIdx]);
  };

  const handleClear = () => {
    fillBackground(bgHex);
    pushSnapshot();
  };

  const handleChangeBg = (hex) => {
    setBgHex(hex);
    fillBackground(hex);
    pushSnapshot();
  };

  const handleDownload = () => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const a = document.createElement('a');
    a.href = cvs.toDataURL('image/png');
    a.download = 'colour-my-feelings.png';
    a.click();
  };

  const getCoords = (e) => {
    const cvs = canvasRef.current;
    const rect = cvs.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * cvs.width,
      y: ((e.clientY - rect.top) / rect.height) * cvs.height,
    };
  };

  const isShapeTool = ['circle', 'heart', 'star', 'line', 'square'].includes(tool);

  const onPointerDown = (e) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    cvs.setPointerCapture?.(e.pointerId);
    const pt = getCoords(e);
    drawingRef.current = true;
    startPtRef.current = pt;
    lastPtRef.current = pt;

    if (isShapeTool) {
      const ctx = cvs.getContext('2d');
      preShapeRef.current = ctx.getImageData(0, 0, cvs.width, cvs.height);
    } else {
      drawStroke(pt, pt);
    }
  };

  const drawStroke = (from, to) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = bgHex;
      ctx.lineWidth = size * 1.5;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else if (tool === 'marker') {
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = color;
      ctx.lineWidth = size * 1.9;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else if (tool === 'spray') {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 18; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * size * 1.3;
        ctx.beginPath();
        ctx.arc(to.x + Math.cos(ang) * dist, to.y + Math.sin(ang) * dist, Math.max(1.2, size * 0.14), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const onPointerMove = (e) => {
    if (!drawingRef.current) return;
    const cvs = canvasRef.current;
    const pt = getCoords(e);

    if (isShapeTool && preShapeRef.current) {
      const ctx = cvs.getContext('2d');
      ctx.putImageData(preShapeRef.current, 0, 0);
      const s = startPtRef.current;
      const r = Math.max(10, Math.hypot(pt.x - s.x, pt.y - s.y));
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      if (tool === 'circle') {
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (tool === 'square') {
        ctx.globalAlpha = 0.88;
        ctx.fillRect(s.x, s.y, pt.x - s.x, pt.y - s.y);
      } else if (tool === 'line') {
        ctx.lineWidth = size * 0.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      } else if (tool === 'heart') {
        ctx.globalAlpha = 0.9;
        drawHeart(ctx, s.x, s.y, r, color);
      } else if (tool === 'star') {
        ctx.globalAlpha = 0.9;
        drawStar(ctx, s.x, s.y, r, color);
      }
      ctx.restore();
    } else {
      drawStroke(lastPtRef.current, pt);
      lastPtRef.current = pt;
    }
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    preShapeRef.current = null;
    pushSnapshot();
  };

  const toolList = [
    { id: 'brush', Icon: Brush, label: t.tools.brush },
    { id: 'marker', Icon: Highlighter, label: t.tools.marker },
    { id: 'spray', Icon: Sparkles, label: t.tools.spray },
    { id: 'circle', Icon: Circle, label: t.tools.circle },
    { id: 'heart', Icon: Heart, label: t.tools.heart },
    { id: 'star', Icon: Star, label: t.tools.star },
    { id: 'square', Icon: Square, label: t.tools.square },
    { id: 'line', Icon: Minus, label: t.tools.line },
    { id: 'eraser', Icon: Eraser, label: t.tools.eraser },
  ];

  return (
    <div className="cmf-studio-wrap">
      {/* Main Canvas Stage */}
      <div className="cmf-easel">
        <canvas
          ref={canvasRef}
          width={860}
          height={460}
          className="cmf-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
          aria-label="Interactive painting canvas"
        />
      </div>

      {/* Studio Palette & Tool Bar */}
      <div className="cmf-toolbar">
        {/* Brushes & Shapes */}
        <div className="cmf-tool-group">
          {toolList.map(({ id, Icon, label }) => (
            <button
              key={id}
              type="button"
              className={`cmf-tool-btn ${tool === id ? 'is-active' : ''}`}
              title={label}
              aria-label={label}
              onClick={() => setTool(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* History + Export */}
        <div className="cmf-action-group">
          <button type="button" className="cmf-icon-btn" onClick={handleUndo} disabled={histIdx <= 0} title={t.tools.undo} aria-label={t.tools.undo}>
            <Undo2 size={16} />
          </button>
          <button type="button" className="cmf-icon-btn" onClick={handleRedo} disabled={histIdx >= history.length - 1} title={t.tools.redo} aria-label={t.tools.redo}>
            <Redo2 size={16} />
          </button>
          <button type="button" className="cmf-icon-btn" onClick={handleClear} title={t.tools.clear} aria-label={t.tools.clear}>
            <Trash2 size={16} />
          </button>
          <button type="button" className="cmf-icon-btn" onClick={handleDownload} title={t.downloadPng} aria-label={t.downloadPng}>
            <Download size={16} />
          </button>
        </div>
      </div>

      <div className="cmf-controls-grid">
        {/* Colours */}
        <div className="cmf-control-card">
          <div className="cmf-swatches">
            {COLOUR_CONFIG.paletteSwatches.map((hex) => (
              <button
                key={hex}
                type="button"
                className={`cmf-swatch ${color === hex && tool !== 'eraser' ? 'is-active' : ''}`}
                style={{ background: hex }}
                aria-label={`Select colour ${hex}`}
                onClick={() => {
                  setColor(hex);
                  if (tool === 'eraser') setTool('brush');
                }}
              />
            ))}
            <input
              type="color"
              className="cmf-color-picker"
              value={color}
              aria-label="Custom colour picker"
              onChange={(e) => {
                setColor(e.target.value);
                if (tool === 'eraser') setTool('brush');
              }}
            />
          </div>
          <label className="cmf-size-row">
            <span>{t.tools.size}: <strong>{size}px</strong></span>
            <input type="range" min="3" max="42" value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </label>
        </div>

        {/* Colour Mixer */}
        <div className="cmf-control-card cmf-mixer">
          <span className="cmf-mini-lbl"><Palette size={13} /> {t.tools.mixTitle}</span>
          <div className="cmf-mix-row">
            <input type="color" value={mixA} onChange={(e) => setMixA(e.target.value)} aria-label="Mix colour A" />
            <span>+</span>
            <input type="color" value={mixB} onChange={(e) => setMixB(e.target.value)} aria-label="Mix colour B" />
            <span>=</span>
            <button
              type="button"
              className="cmf-mixed-btn"
              style={{ background: mixedHex }}
              onClick={() => {
                setColor(mixedHex);
                if (tool === 'eraser') setTool('brush');
              }}
              title={t.tools.addMix}
            >
              {t.tools.addMix}
            </button>
          </div>
        </div>

        {/* Canvas Background Tints */}
        <div className="cmf-control-card">
          <span className="cmf-mini-lbl">{t.tools.bgTitle}</span>
          <div className="cmf-bg-row">
            {COLOUR_CONFIG.canvasBgs.map((bg) => (
              <button
                key={bg.id}
                type="button"
                className={`cmf-bg-swatch ${bgHex === bg.hex ? 'is-active' : ''}`}
                style={{ background: bg.hex }}
                title={bg.label}
                aria-label={bg.label}
                onClick={() => handleChangeBg(bg.hex)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
