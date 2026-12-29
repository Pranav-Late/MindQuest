import React, { useRef, useState } from 'react';
import { ENVIRONMENTS, WALL_COLORS, ROOM_OBJECTS } from './havenCatalog';

/** Illustrated SVG icons for draggable room objects */
export function HavenObjectSvg({ objId }) {
  switch (objId) {
    case 'sofa':
      return (
        <svg viewBox="0 0 120 70" width="100%" height="100%">
          <rect x="10" y="14" width="100" height="36" rx="12" fill="#c68f8c" stroke="#7d524f" strokeWidth="2.5" />
          <rect x="4" y="28" width="18" height="30" rx="8" fill="#b47976" stroke="#7d524f" strokeWidth="2.5" />
          <rect x="98" y="28" width="18" height="30" rx="8" fill="#b47976" stroke="#7d524f" strokeWidth="2.5" />
          <rect x="16" y="34" width="44" height="22" rx="6" fill="#d9a6a3" stroke="#7d524f" strokeWidth="2" />
          <rect x="60" y="34" width="44" height="22" rx="6" fill="#d9a6a3" stroke="#7d524f" strokeWidth="2" />
          <rect x="14" y="56" width="8" height="10" rx="2" fill="#6b4a35" />
          <rect x="98" y="56" width="8" height="10" rx="2" fill="#6b4a35" />
        </svg>
      );
    case 'armchair':
      return (
        <svg viewBox="0 0 72 68" width="100%" height="100%">
          <rect x="10" y="10" width="52" height="38" rx="14" fill="#89a58f" stroke="#4d6352" strokeWidth="2.5" />
          <rect x="6" y="28" width="14" height="26" rx="6" fill="#728e78" stroke="#4d6352" strokeWidth="2" />
          <rect x="52" y="28" width="14" height="26" rx="6" fill="#728e78" stroke="#4d6352" strokeWidth="2" />
          <rect x="16" y="34" width="40" height="18" rx="5" fill="#a8c2ad" stroke="#4d6352" strokeWidth="2" />
          <rect x="16" y="53" width="6" height="10" rx="2" fill="#6b4a35" />
          <rect x="50" y="53" width="6" height="10" rx="2" fill="#6b4a35" />
        </svg>
      );
    case 'bookshelf':
      return (
        <svg viewBox="0 0 80 112" width="100%" height="100%">
          <rect x="6" y="6" width="68" height="100" rx="4" fill="#9e7453" stroke="#5d3f28" strokeWidth="2.5" />
          <rect x="12" y="14" width="56" height="24" fill="#7d593e" />
          <rect x="12" y="44" width="56" height="24" fill="#7d593e" />
          <rect x="12" y="74" width="56" height="24" fill="#7d593e" />
          <rect x="16" y="19" width="9" height="19" fill="#c98e8b" />
          <rect x="26" y="21" width="8" height="17" fill="#7fa39c" />
          <rect x="35" y="18" width="10" height="20" fill="#dfc47c" />
          <rect x="49" y="20" width="9" height="18" fill="#a89bc4" />
          <rect x="18" y="49" width="8" height="19" fill="#88a6b8" />
          <rect x="28" y="51" width="11" height="17" fill="#d9a6a3" />
          <circle cx="52" cy="58" r="7" fill="#e8dcc8" />
          <rect x="16" y="79" width="10" height="19" fill="#7e9e84" />
          <rect x="28" y="81" width="9" height="17" fill="#e3cf99" />
          <rect x="40" y="78" width="10" height="20" fill="#9aa8c4" />
        </svg>
      );
    case 'rug':
      return (
        <svg viewBox="0 0 140 48" width="100%" height="100%">
          <ellipse cx="70" cy="24" rx="66" ry="20" fill="#e8d8cc" stroke="#b99a86" strokeWidth="2" />
          <ellipse cx="70" cy="24" rx="52" ry="14" fill="none" stroke="#c68f8c" strokeWidth="2" strokeDasharray="6 4" />
          <ellipse cx="70" cy="24" rx="34" ry="8" fill="#dfd0c4" />
        </svg>
      );
    case 'table':
      return (
        <svg viewBox="0 0 78 48" width="100%" height="100%">
          <rect x="6" y="10" width="66" height="12" rx="4" fill="#b38862" stroke="#6b4a35" strokeWidth="2" />
          <rect x="14" y="22" width="7" height="22" rx="2" fill="#8c6443" />
          <rect x="57" y="22" width="7" height="22" rx="2" fill="#8c6443" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 50 98" width="100%" height="100%">
          <circle cx="25" cy="22" r="21" fill="#fae29f" opacity="0.28" />
          <path d="M12 10 L38 10 L44 32 L6 32 Z" fill="#f7e3b2" stroke="#a68142" strokeWidth="2" />
          <line x1="25" y1="32" x2="25" y2="88" stroke="#6b4a35" strokeWidth="4" />
          <ellipse cx="25" cy="89" rx="14" ry="5" fill="#6b4a35" />
        </svg>
      );
    case 'candles':
      return (
        <svg viewBox="0 0 48 42" width="100%" height="100%">
          <rect x="10" y="18" width="12" height="20" rx="2" fill="#f7e8c6" stroke="#c2a778" strokeWidth="1.5" />
          <rect x="26" y="12" width="12" height="26" rx="2" fill="#ecd5d0" stroke="#ba938b" strokeWidth="1.5" />
          <ellipse cx="16" cy="13" rx="3" ry="5" fill="#f6c453" />
          <ellipse cx="32" cy="7" rx="3" ry="5" fill="#f6c453" />
        </svg>
      );
    case 'plant':
      return (
        <svg viewBox="0 0 52 72" width="100%" height="100%">
          <path d="M14 44 L38 44 L34 66 L18 66 Z" fill="#c9866b" stroke="#854c37" strokeWidth="2" />
          <ellipse cx="26" cy="28" rx="9" ry="18" fill="#6c9a74" transform="rotate(-24 20 34)" />
          <ellipse cx="26" cy="28" rx="9" ry="18" fill="#5b8764" transform="rotate(24 32 34)" />
          <ellipse cx="26" cy="22" rx="7" ry="16" fill="#82b08a" />
        </svg>
      );
    case 'hanging':
      return (
        <svg viewBox="0 0 54 76" width="100%" height="100%">
          <line x1="27" y1="0" x2="27" y2="20" stroke="#6b4a35" strokeWidth="2" />
          <path d="M14 20 L40 20 L35 38 L19 38 Z" fill="#e6dccd" stroke="#a6957e" strokeWidth="2" />
          <path d="M18 36 Q12 52 16 68 M27 36 Q25 56 29 72 M36 36 Q42 52 38 66" fill="none" stroke="#5b8764" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="15" cy="48" r="4" fill="#7aa682" />
          <circle cx="28" cy="56" r="4" fill="#66946e" />
          <circle cx="39" cy="52" r="4" fill="#85b08c" />
        </svg>
      );
    case 'blanket':
      return (
        <svg viewBox="0 0 60 52" width="100%" height="100%">
          <path d="M10 22 L50 22 L45 48 L15 48 Z" fill="#c9a87c" stroke="#856540" strokeWidth="2" />
          <path d="M14 22 C16 8 44 8 46 22 Z" fill="#d6c6e1" stroke="#8e7aa0" strokeWidth="2" />
          <path d="M22 14 L38 14" stroke="#f4ecf7" strokeWidth="2" />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 54 40" width="100%" height="100%">
          <ellipse cx="27" cy="30" rx="24" ry="7" fill="#b38862" stroke="#6b4a35" strokeWidth="1.5" />
          <rect x="12" y="14" width="18" height="16" rx="4" fill="#f7f1e3" stroke="#99856c" strokeWidth="1.8" />
          <path d="M30 18 C36 18 36 26 30 26" fill="none" stroke="#99856c" strokeWidth="2" />
          <path d="M18 10 Q16 5 19 3 M24 10 Q22 5 25 3" fill="none" stroke="#c8b8a4" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'guitar':
      return (
        <svg viewBox="0 0 44 88" width="100%" height="100%">
          <line x1="22" y1="6" x2="22" y2="48" stroke="#5d3f28" strokeWidth="5" />
          <circle cx="22" cy="54" r="12" fill="#d49e6a" stroke="#7d522d" strokeWidth="2" />
          <circle cx="22" cy="68" r="15" fill="#d49e6a" stroke="#7d522d" strokeWidth="2" />
          <circle cx="22" cy="58" r="4" fill="#5d3f28" />
        </svg>
      );
    case 'photos':
      return (
        <svg viewBox="0 0 76 54" width="100%" height="100%">
          <rect x="4" y="6" width="32" height="36" rx="3" fill="#fffdf8" stroke="#8c6b4a" strokeWidth="3" />
          <rect x="9" y="11" width="22" height="26" fill="#d4e2e6" />
          <circle cx="17" cy="20" r="4" fill="#f2d388" />
          <rect x="42" y="12" width="30" height="32" rx="3" fill="#fffdf8" stroke="#b58d8a" strokeWidth="3" />
          <rect x="47" y="17" width="20" height="22" fill="#e6d9e8" />
        </svg>
      );
    case 'easel':
      return (
        <svg viewBox="0 0 60 86" width="100%" height="100%">
          <line x1="30" y1="8" x2="10" y2="82" stroke="#8c6443" strokeWidth="4" strokeLinecap="round" />
          <line x1="30" y1="8" x2="50" y2="82" stroke="#8c6443" strokeWidth="4" strokeLinecap="round" />
          <rect x="12" y="18" width="36" height="34" rx="2" fill="#fffdf8" stroke="#a68a6b" strokeWidth="2" />
          <circle cx="24" cy="30" r="6" fill="#e8b8a8" />
          <circle cx="36" cy="38" r="7" fill="#b7c9d9" />
        </svg>
      );
    case 'cushion':
      return (
        <svg viewBox="0 0 62 42" width="100%" height="100%">
          <ellipse cx="31" cy="24" rx="27" ry="14" fill="#b9a9dc" stroke="#6f5e94" strokeWidth="2" />
          <ellipse cx="31" cy="20" rx="22" ry="9" fill="#cfc3e8" />
          <circle cx="31" cy="20" r="3" fill="#6f5e94" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 46 42" width="100%" height="100%">
          <rect x="6" y="6" width="34" height="30" rx="4" fill="#89a58f" stroke="#4d6352" strokeWidth="2" />
          <rect x="10" y="10" width="26" height="22" fill="#f7f1e3" />
          <line x1="14" y1="16" x2="32" y2="16" stroke="#a99f91" strokeWidth="2" />
          <line x1="14" y1="22" x2="28" y2="22" stroke="#a99f91" strokeWidth="2" />
        </svg>
      );
  }
}

function WindowScenery({ view, isNight }) {
  const sky = isNight ? '#1f2d40' : view === 'rain' ? '#bfd0de' : '#cfe7f7';
  return (
    <svg viewBox="0 0 180 120" className="msh-window-svg" aria-hidden="true">
      <rect width="180" height="120" fill={sky} />
      {isNight && (
        <>
          <circle cx="140" cy="28" r="12" fill="#f8eab4" />
          <circle cx="34" cy="22" r="2" fill="#fff" />
          <circle cx="72" cy="18" r="1.5" fill="#fff" />
          <circle cx="108" cy="36" r="1.8" fill="#fff" />
        </>
      )}
      {!isNight && <circle cx="140" cy="28" r="14" fill="#fae596" opacity="0.9" />}
      {(view === 'trees' || view === 'garden') && (
        <>
          <path d="M0 95 Q45 70 90 88 T180 82 L180 120 L0 120 Z" fill={isNight ? '#213a2d' : '#7ba682'} />
          <circle cx="42" cy="74" r="22" fill={isNight ? '#2a4d3a' : '#5e8c68'} />
          <circle cx="130" cy="78" r="18" fill={isNight ? '#2a4d3a' : '#6c9c75'} />
        </>
      )}
      {view === 'sea' && (
        <>
          <rect x="0" y="72" width="180" height="48" fill={isNight ? '#1d4563' : '#63a6cb'} />
          <path d="M0 84 Q30 78 60 84 T120 84 T180 84" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
          <path d="M0 100 Q35 94 70 100 T140 100 T180 100" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
        </>
      )}
      {view === 'peaks' && (
        <>
          <polygon points="0,120 55,48 115,120" fill={isNight ? '#333b59' : '#7e8ca8'} />
          <polygon points="65,120 128,40 185,120" fill={isNight ? '#29304a' : '#6a7894'} />
          <polygon points="128,40 112,60 144,60" fill={isNight ? '#a8b2cc' : '#f4f7fc'} />
        </>
      )}
      {(view === 'city-soft' || view === 'rain') && (
        <>
          <rect x="18" y="62" width="28" height="58" fill={isNight ? '#2a3347' : '#8596ab'} />
          <rect x="52" y="48" width="34" height="72" fill={isNight ? '#222a3b' : '#728499'} />
          <rect x="96" y="68" width="28" height="52" fill={isNight ? '#2a3347' : '#8596ab'} />
          <rect x="132" y="54" width="32" height="66" fill={isNight ? '#222a3b' : '#728499'} />
          <rect x="60" y="60" width="6" height="8" fill="#fae596" opacity="0.8" />
          <rect x="72" y="76" width="6" height="8" fill="#fae596" opacity="0.7" />
          <rect x="140" y="68" width="6" height="8" fill="#fae596" opacity="0.8" />
          {view === 'rain' && (
            <g stroke="rgba(235,244,255,0.65)" strokeWidth="1.5">
              <line x1="22" y1="10" x2="14" y2="30" />
              <line x1="66" y1="18" x2="58" y2="38" />
              <line x1="110" y1="8" x2="102" y2="28" />
              <line x1="154" y1="22" x2="146" y2="42" />
              <line x1="42" y1="48" x2="34" y2="68" />
              <line x1="126" y1="44" x2="118" y2="64" />
            </g>
          )}
        </>
      )}
      {/* Window pane mullions */}
      <line x1="90" y1="0" x2="90" y2="120" stroke="#f7efe3" strokeWidth="5" />
      <line x1="0" y1="62" x2="180" y2="62" stroke="#f7efe3" strokeWidth="5" />
    </svg>
  );
}

/**
 * Reusable interactive draggable room canvas for My Safe Haven.
 */
export default function RoomCanvas({
  envId,
  wallId,
  isNight,
  glowLevel,
  items,
  selectedUid,
  onSelectUid,
  onMoveItem,
  interactive = true,
}) {
  const stageRef = useRef(null);
  const [draggingUid, setDraggingUid] = useState(null);

  const env = ENVIRONMENTS.find((e) => e.id === envId) || ENVIRONMENTS[0];
  const wall = WALL_COLORS.find((w) => w.id === wallId) || WALL_COLORS[0];

  const handlePointerMove = (e) => {
    if (!interactive || !draggingUid || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(16, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    onMoveItem(draggingUid, Math.round(xPct), Math.round(yPct));
  };

  const handlePointerUp = () => setDraggingUid(null);

  return (
    <div
      ref={stageRef}
      className={`msh-room ${isNight ? 'is-night' : ''}`}
      style={{ background: wall.hex, borderColor: wall.trim }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onClick={(e) => {
        if (interactive && e.target === stageRef.current) onSelectUid(null);
      }}
    >
      {/* Back wall wainscoting + warm wood floor */}
      <div className="msh-wainscot" style={{ borderColor: wall.trim }} />
      <div className="msh-floor" />

      {/* Central window showing chosen environment */}
      <div className="msh-window-frame">
        <WindowScenery view={env.windowView} isNight={isNight} />
      </div>

      {/* Night / warm ambient lighting overlay */}
      <div
        className="msh-light-overlay"
        style={{
          opacity: isNight ? Math.max(0.15, 0.56 - glowLevel * 0.004) : Math.max(0, (100 - glowLevel) * 0.0018),
        }}
      />

      {/* Draggable cozy room objects */}
      {items.map((item) => {
        const meta = ROOM_OBJECTS.find((o) => o.id === item.objId);
        if (!meta) return null;
        const selected = interactive && selectedUid === item.uid;
        return (
          <div
            key={item.uid}
            className={`msh-placed-item ${selected ? 'is-selected' : ''} ${draggingUid === item.uid ? 'is-dragging' : ''}`}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: meta.w * (item.scale || 1),
              height: meta.h * (item.scale || 1),
              transform: `translate(-50%, -50%) rotate(${item.rotate || 0}deg)`,
              cursor: interactive ? 'grab' : 'default',
            }}
            onPointerDown={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onSelectUid(item.uid);
              setDraggingUid(item.uid);
            }}
            role={interactive ? 'button' : undefined}
            aria-label={meta.id}
          >
            <HavenObjectSvg objId={item.objId} />
          </div>
        );
      })}
    </div>
  );
}
