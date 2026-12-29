import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Home,
  Sun,
  Moon,
  Languages,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Check,
  Plus,
  Minus,
  RotateCcw,
  RotateCw,
  Save,
  Volume2,
  Calendar,
  HeartHandshake,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  HAVEN_CONFIG,
  ENVIRONMENTS,
  WALL_COLORS,
  AMBIENT_SOUNDS,
  ROOM_OBJECTS,
  COMFORT_FEATURES,
  DEFAULT_PLACEMENT,
} from './havenCatalog';
import { MSH_TEXT } from './havenTranslations';
import RoomCanvas, { HavenObjectSvg } from './RoomCanvas';
import BrainyMascot from '../../components/BrainyMascot';
import './MySafeHaven.css';

const STORAGE_PREFIX = 'mindquest_safe_haven_v1_';

function loadStore(user) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${user?.id || 'guest'}`);
    if (!raw) return { spaces: [], actions: [] };
    const p = JSON.parse(raw);
    return {
      spaces: Array.isArray(p?.spaces) ? p.spaces : [],
      actions: Array.isArray(p?.actions) ? p.actions : [],
    };
  } catch {
    return { spaces: [], actions: [] };
  }
}

function saveStore(user, next) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${user?.id || 'guest'}`, JSON.stringify(next));
  } catch {
    // ignore
  }
}

function HavenSlider({ label, value, onChange }) {
  return (
    <div className="msh-slider-box">
      <div className="msh-slider-head"><span>{label}</span><strong>{value}/10</strong></div>
      <input type="range" min="0" max="10" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/**
 * My Safe Haven — Cozy Emotional Regulation Space Designer
 * Category: Emotional Regulation
 */
export default function MySafeHaven({
  user = null,
  onComplete = null,
  onBack = null,
  initialLanguage = 'en',
}) {
  const [lang, setLang] = useState(
    HAVEN_CONFIG.languages.some((l) => l.id === initialLanguage) ? initialLanguage : 'en'
  );
  const [phase, setPhase] = useState('intro'); // intro | pre | design | comfort | transfer | post | report
  const [showGallery, setShowGallery] = useState(false);
  const [showDash, setShowDash] = useState(false);
  const [dashDays, setDashDays] = useState(7);

  const [store, setStore] = useState(() => loadStore(user));
  useEffect(() => {
    setStore(loadStore(user));
  }, [user]);

  // Room design state
  const [spaceName, setSpaceName] = useState('');
  const [envId, setEnvId] = useState('forest');
  const [wallId, setWallId] = useState('beige');
  const [isNight, setIsNight] = useState(false);
  const [glowLevel, setGlowLevel] = useState(78);
  const [ambientSound, setAmbientSound] = useState('rain');
  const [items, setItems] = useState(DEFAULT_PLACEMENT);
  const [selectedUid, setSelectedUid] = useState(null);
  const [saveNotice, setSaveNotice] = useState('');

  // Comfort corner & real-life transfer
  const [comfortPicks, setComfortPicks] = useState(['plants', 'lighting']);
  const [customComfort, setCustomComfort] = useState('');
  const [realAction, setRealAction] = useState('');
  const [customAction, setCustomAction] = useState('');

  // Before / After check-in
  const [preComfort, setPreComfort] = useState(5);
  const [preOverwhelm, setPreOverwhelm] = useState(5);
  const [preSupported, setPreSupported] = useState(5);
  const [postComfort, setPostComfort] = useState(5);
  const [postOverwhelm, setPostOverwhelm] = useState(5);
  const [postSupported, setPostSupported] = useState(5);
  const [reflection, setReflection] = useState('');
  const [reportData, setReportData] = useState(null);

  const startRef = useRef(0);
  const t = MSH_TEXT[lang] || MSH_TEXT.en;
  const isDev = lang !== 'en';

  const startDesigning = () => {
    startRef.current = Date.now();
    setPhase('design');
  };

  const addObject = (objId) => {
    const uid = `obj-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const nextItem = {
      uid,
      objId,
      x: 32 + Math.floor(Math.random() * 36),
      y: 48 + Math.floor(Math.random() * 32),
      scale: 1,
      rotate: 0,
    };
    setItems((prev) => [...prev, nextItem]);
    setSelectedUid(uid);
  };

  const rotateItem = (uid, deltaDeg) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.uid !== uid) return it;
        const nextDeg = ((it.rotate || 0) + deltaDeg) % 360;
        return { ...it, rotate: nextDeg };
      })
    );
  };

  const saveCurrentDesign = () => {
    const saved = {
      id: `haven-${Date.now()}`,
      name: spaceName.trim() || `${t.envs[envId]} Design`,
      createdAt: new Date().toISOString(),
      envId,
      wallId,
      isNight,
      glowLevel,
      ambientSound,
      items,
      comfortPicks,
    };
    const nextStore = {
      ...store,
      spaces: [saved, ...store.spaces].slice(0, 25),
    };
    setStore(nextStore);
    saveStore(user, nextStore);
    setSaveNotice(`Saved "${saved.name}" to My Designs!`);
    window.setTimeout(() => setSaveNotice(''), 2600);
  };

  const moveItem = (uid, x, y) => {
    setItems((prev) => prev.map((it) => (it.uid === uid ? { ...it, x, y } : it)));
  };

  const scaleItem = (uid, delta) => {
    setItems((prev) =>
      prev.map((it) =>
        it.uid === uid
          ? { ...it, scale: Math.max(0.65, Math.min(1.45, Number(((it.scale || 1) + delta).toFixed(2)))) }
          : it
      )
    );
  };

  const removeItem = (uid) => {
    setItems((prev) => prev.filter((it) => it.uid !== uid));
    setSelectedUid(null);
  };

  const toggleComfortPick = (feat) => {
    setComfortPicks((prev) => {
      if (prev.includes(feat)) return prev.filter((x) => x !== feat);
      if (prev.length >= 5) return prev;
      return [...prev, feat];
    });
  };

  const addCustomComfort = () => {
    const val = customComfort.trim();
    if (!val || comfortPicks.length >= 5 || comfortPicks.includes(val)) return;
    setComfortPicks((prev) => [...prev, val]);
    setCustomComfort('');
  };

  const finalizeSpace = () => {
    const durationSec = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
    const chosenAction = customAction.trim() || realAction || t.transferIdeas[0];
    const space = {
      id: `haven-${Date.now()}`,
      name: spaceName.trim() || t.envs[envId],
      createdAt: new Date().toISOString(),
      envId,
      wallId,
      isNight,
      glowLevel,
      ambientSound,
      items,
      comfortPicks,
      realAction: chosenAction,
      reflection: reflection.trim(),
      before: { comfort: preComfort, overwhelm: preOverwhelm, supported: preSupported },
      after: { comfort: postComfort, overwhelm: postOverwhelm, supported: postSupported },
      durationSeconds: durationSec,
    };

    const actionEntry = {
      id: `act-${Date.now()}`,
      text: chosenAction,
      done: false,
      createdAt: space.createdAt,
    };

    const nextStore = {
      spaces: [space, ...store.spaces].slice(0, 25),
      actions: [actionEntry, ...store.actions].slice(0, 40),
    };
    setStore(nextStore);
    saveStore(user, nextStore);

    const payload = {
      userId: user?.id ?? 'guest',
      user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
      gameId: HAVEN_CONFIG.gameId,
      gameName: t.title,
      gameTitle: 'My Safe Haven',
      category: HAVEN_CONFIG.category,
      language: lang,
      envId,
      comfortPicks,
      realAction: chosenAction,
      before: space.before,
      after: space.after,
      durationSeconds: durationSec,
      timeTakenSeconds: durationSec,
      score: Math.min(100, 65 + Math.min(20, items.length * 3) + Math.min(15, comfortPicks.length * 3)),
      completedAt: space.createdAt,
    };

    setReportData({ ...space, actionId: actionEntry.id });
    setPhase('report');
    if (typeof onComplete === 'function') onComplete(payload);
  };

  const loadExistingSpace = (sp) => {
    setSpaceName(sp.name);
    setEnvId(sp.envId);
    setWallId(sp.wallId);
    setIsNight(sp.isNight);
    setGlowLevel(sp.glowLevel);
    setAmbientSound(sp.ambientSound || 'rain');
    setItems(sp.items || DEFAULT_PLACEMENT);
    setComfortPicks(sp.comfortPicks || []);
    setShowGallery(false);
    startRef.current = Date.now();
    setPhase('design');
  };

  const deleteSpace = (id) => {
    const next = { ...store, spaces: store.spaces.filter((s) => s.id !== id) };
    setStore(next);
    saveStore(user, next);
  };

  const toggleActionDone = (actionId) => {
    const next = {
      ...store,
      actions: store.actions.map((a) => (a.id === actionId ? { ...a, done: !a.done } : a)),
    };
    setStore(next);
    saveStore(user, next);
  };

  const dashStats = useMemo(() => {
    const cutoff = Date.now() - dashDays * 24 * 60 * 60 * 1000;
    const recentSpaces = store.spaces.filter((s) => new Date(s.createdAt).getTime() >= cutoff);
    const recentActions = store.actions.filter((a) => new Date(a.createdAt).getTime() >= cutoff);
    const days = new Set(recentSpaces.map((s) => s.createdAt.slice(0, 10))).size;
    const freq = {};
    recentSpaces.forEach((s) =>
      (s.comfortPicks || []).forEach((p) => {
        freq[p] = (freq[p] || 0) + 1;
      })
    );
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 4);
    return {
      spacesCount: recentSpaces.length,
      actionsDone: recentActions.filter((a) => a.done).length,
      actionsTotal: recentActions.length,
      days,
      top,
    };
  }, [store, dashDays]);

  const langBar = (
    <div className="msh-lang-bar" role="group" aria-label="Language">
      <Languages size={14} />
      {HAVEN_CONFIG.languages.map((l) => (
        <button
          key={l.id}
          type="button"
          className={`msh-lang-btn ${lang === l.id ? 'is-active' : ''}`}
          onClick={() => setLang(l.id)}
        >
          {l.nativeLabel}
        </button>
      ))}
    </div>
  );

  const galleryModal = showGallery && (
    <div className="msh-modal-backdrop" role="dialog" aria-label={t.galleryTitle}>
      <div className="msh-modal">
        <div className="msh-top-row">
          <h3 className="msh-modal-title"><Lock size={16} /> {t.galleryTitle}</h3>
          <button type="button" className="msh-ghost-btn" onClick={() => setShowGallery(false)}>{t.close}</button>
        </div>
        <p className="msh-note">{t.galleryPrivate}</p>
        {store.spaces.length === 0 ? (
          <p className="msh-note">{t.galleryEmpty}</p>
        ) : (
          <div className="msh-gal-list">
            {store.spaces.map((sp) => (
              <div key={sp.id} className="msh-gal-item">
                <div>
                  <strong>{sp.name}</strong>
                  <small>{t.envs[sp.envId]} · {sp.createdAt.slice(0, 10)} · {sp.items.length} items</small>
                </div>
                <div className="msh-top-right">
                  <button type="button" className="msh-btn msh-btn-soft msh-btn-sm" onClick={() => loadExistingSpace(sp)}>
                    {t.editBtn}
                  </button>
                  <button type="button" className="msh-del-btn" onClick={() => deleteSpace(sp.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const dashModal = showDash && (
    <div className="msh-modal-backdrop" role="dialog" aria-label={t.dashTitle}>
      <div className="msh-modal">
        <div className="msh-top-row">
          <h3 className="msh-modal-title"><Calendar size={16} /> {t.dashTitle}</h3>
          <button type="button" className="msh-ghost-btn" onClick={() => setShowDash(false)}>{t.close}</button>
        </div>
        <div className="msh-range-tabs">
          {[7, 14, 30].map((d) => (
            <button key={d} type="button" className={`msh-pill-tab ${dashDays === d ? 'is-active' : ''}`} onClick={() => setDashDays(d)}>
              {t.daysLbl(d)}
            </button>
          ))}
        </div>
        <div className="msh-dash-grid">
          <div className="msh-dash-box"><span>{t.spacesCreated}</span><strong>{dashStats.spacesCount}</strong></div>
          <div className="msh-dash-box"><span>{t.actionsTried}</span><strong>{dashStats.actionsDone}/{dashStats.actionsTotal}</strong></div>
          <div className="msh-dash-box"><span>{t.activeDays}</span><strong>{dashStats.days}</strong></div>
        </div>
        {dashStats.top.length > 0 && (
          <div className="msh-top-feats">
            <small>{t.topFeatures}</small>
            <div className="msh-chip-row">
              {dashStats.top.map(([k, n]) => (
                <span key={k} className="msh-mini-chip">{t.features[k] || k} ({n})</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const twilightBg = (
    <div className="msh-twilight-bg" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className={`msh-star s-${n}`} />)}
      {[1, 2, 3, 4].map((n) => <span key={n} className={`msh-ember e-${n}`} />)}
    </div>
  );

  const rootCls = `msh-root ${isDev ? 'is-devanagari' : ''}`;

  /* INTRO */
  if (phase === 'intro') {
    return (
      <div className={rootCls} lang={lang}>
        {twilightBg}
        <div className="msh-container">
          <div className="msh-card">
            <div className="msh-top-row">
              <span className="msh-brand"><Home size={14} /> {t.brand}</span>
              <div className="msh-top-right">
                {langBar}
                {onBack && (
                  <button type="button" className="msh-ghost-btn" onClick={onBack}>
                    <ArrowLeft size={14} /> {t.backToMQ}
                  </button>
                )}
              </div>
            </div>

            <div className="msh-hero-row">
              <BrainyMascot variant="haven" size={76} />
              <div>
                <h1 className="msh-title">{t.title}</h1>
                <p className="msh-subtitle">{t.subtitle}</p>
              </div>
            </div>

            <h2 className="msh-label">{t.envLabel}</h2>
            <div className="msh-env-grid">
              {ENVIRONMENTS.map((env) => (
                <button
                  key={env.id}
                  type="button"
                  className={`msh-env-card ${envId === env.id ? 'is-active' : ''}`}
                  onClick={() => setEnvId(env.id)}
                >
                  <span className="msh-env-swatch" style={{ background: env.daySky, borderColor: env.accent }} />
                  <strong>{t.envs[env.id]}</strong>
                </button>
              ))}
            </div>

            <div className="msh-footer-row">
              <div className="msh-top-right">
                <button type="button" className="msh-btn msh-btn-soft" onClick={() => setShowGallery(true)}>
                  <Lock size={14} /> {t.galleryBtn} ({store.spaces.length})
                </button>
                <button type="button" className="msh-btn msh-btn-soft" onClick={() => setShowDash(true)}>
                  <Calendar size={14} /> {t.dashboardBtn}
                </button>
              </div>
              <button type="button" className="msh-btn msh-btn-primary" onClick={() => setPhase('pre')}>
                {t.startBtn} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
        {galleryModal}
        {dashModal}
      </div>
    );
  }

  /* PRE-CHECK */
  if (phase === 'pre') {
    return (
      <div className={rootCls} lang={lang}>
        {twilightBg}
        <div className="msh-container msh-narrow">
          <div className="msh-card">
            <div className="msh-top-row">
              <button type="button" className="msh-ghost-btn" onClick={() => setPhase('intro')}>
                <ArrowLeft size={14} /> {t.back}
              </button>
              {langBar}
            </div>
            <h2 className="msh-section-title">{t.preTitle}</h2>
            <p className="msh-subtitle">{t.preDesc}</p>
            <HavenSlider label={t.comfortLbl} value={preComfort} onChange={setPreComfort} />
            <HavenSlider label={t.overwhelmLbl} value={preOverwhelm} onChange={setPreOverwhelm} />
            <HavenSlider label={t.supportedLbl} value={preSupported} onChange={setPreSupported} />
            <button type="button" className="msh-btn msh-btn-primary msh-full" onClick={startDesigning}>
              <Home size={15} /> {t.enterDesigner}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* DESIGN YOUR SPACE */
  if (phase === 'design') {
    const selectedItem = items.find((i) => i.uid === selectedUid);
    return (
      <div className={rootCls} lang={lang}>
        {twilightBg}
        <div className="msh-container msh-wide">
          <div className="msh-card">
            <div className="msh-top-row">
              <div className="msh-top-right">
                <button type="button" className="msh-ghost-btn" onClick={() => setPhase('intro')}>
                  <ArrowLeft size={14} /> {t.back}
                </button>
                <span className="msh-brand">{t.envs[envId]}</span>
              </div>
              {langBar}
            </div>

            <div className="msh-design-grid">
              {/* Interactive Room Canvas */}
              <div>
                <RoomCanvas
                  envId={envId}
                  wallId={wallId}
                  isNight={isNight}
                  glowLevel={glowLevel}
                  items={items}
                  selectedUid={selectedUid}
                  onSelectUid={setSelectedUid}
                  onMoveItem={moveItem}
                  interactive
                />
                {selectedItem && (
                  <div className="msh-selected-bar">
                    <span>{t.selectedControls} <strong>{t.objects[selectedItem.objId]}</strong> {selectedItem.rotate ? `(${selectedItem.rotate}°)` : ''}</span>
                    <div className="msh-top-right">
                      <button type="button" className="msh-ctrl-btn" onClick={() => rotateItem(selectedItem.uid, -15)} title="Rotate left">
                        <RotateCcw size={13} /> -15°
                      </button>
                      <button type="button" className="msh-ctrl-btn" onClick={() => rotateItem(selectedItem.uid, 15)} title="Rotate right">
                        <RotateCw size={13} /> +15°
                      </button>
                      <button type="button" className="msh-ctrl-btn" onClick={() => scaleItem(selectedItem.uid, -0.15)}>
                        <Minus size={13} /> {t.smaller}
                      </button>
                      <button type="button" className="msh-ctrl-btn" onClick={() => scaleItem(selectedItem.uid, 0.15)}>
                        <Plus size={13} /> {t.bigger}
                      </button>
                      <button type="button" className="msh-del-btn" onClick={() => removeItem(selectedItem.uid)}>
                        <Trash2 size={13} /> {t.remove}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Designer Controls Panel */}
              <div className="msh-sidebar">
                <input
                  type="text"
                  className="msh-input"
                  value={spaceName}
                  onChange={(e) => setSpaceName(e.target.value)}
                  placeholder={t.spaceNamePlaceholder}
                />

                {/* Day / Night & Glow */}
                <div className="msh-panel-sec">
                  <div className="msh-top-row" style={{ marginBottom: 6 }}>
                    <button type="button" className={`msh-toggle ${!isNight ? 'is-active' : ''}`} onClick={() => setIsNight(false)}>
                      <Sun size={14} /> {t.dayBtn}
                    </button>
                    <button type="button" className={`msh-toggle ${isNight ? 'is-active' : ''}`} onClick={() => setIsNight(true)}>
                      <Moon size={14} /> {t.nightBtn}
                    </button>
                  </div>
                  <label className="msh-glow-lbl">
                    <span>{t.lightLabel}: {glowLevel}%</span>
                    <input type="range" min="10" max="100" value={glowLevel} onChange={(e) => setGlowLevel(Number(e.target.value))} />
                  </label>
                </div>

                {/* Wall colours */}
                <div className="msh-panel-sec">
                  <small>{t.wallLabel}</small>
                  <div className="msh-swatch-row">
                    {WALL_COLORS.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        className={`msh-wall-dot ${wallId === w.id ? 'is-active' : ''}`}
                        style={{ background: w.hex, borderColor: w.trim }}
                        onClick={() => setWallId(w.id)}
                        aria-label={w.id}
                      />
                    ))}
                  </div>
                </div>

                {/* Ambient Sound */}
                <div className="msh-panel-sec">
                  <small><Volume2 size={12} /> {t.soundLabel}</small>
                  <div className="msh-sound-row">
                    {AMBIENT_SOUNDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`msh-chip-btn ${ambientSound === s ? 'is-active' : ''}`}
                        onClick={() => setAmbientSound(s)}
                      >
                        {t.sounds[s]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pictorial Object Adder */}
                <div className="msh-panel-sec">
                  <small>{t.objectsLabel}</small>
                  <div className="msh-obj-grid msh-obj-grid-pic">
                    {ROOM_OBJECTS.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        className="msh-obj-btn msh-obj-pic-btn"
                        onClick={() => addObject(o.id)}
                        title={t.objects[o.id]}
                        aria-label={`Add ${t.objects[o.id]}`}
                      >
                        <span className="msh-obj-thumb">
                          <HavenObjectSvg objId={o.id} />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {saveNotice && (
                  <div className="msh-save-toast" role="status">
                    <Check size={14} /> {saveNotice}
                  </div>
                )}

                <div className="msh-save-row">
                  <button type="button" className="msh-btn msh-btn-soft msh-btn-sm" onClick={saveCurrentDesign}>
                    <Save size={14} /> Save My Design
                  </button>
                  <button type="button" className="msh-btn msh-btn-soft msh-btn-sm" onClick={() => setShowGallery(true)}>
                    <Lock size={14} /> My Designs ({store.spaces.length})
                  </button>
                </div>

                <button type="button" className="msh-btn msh-btn-primary msh-full" onClick={() => setPhase('comfort')}>
                  {t.nextComfortBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
        {galleryModal}
      </div>
    );
  }

  /* COMFORT CORNER */
  if (phase === 'comfort') {
    return (
      <div className={rootCls} lang={lang}>
        {twilightBg}
        <div className="msh-container msh-narrow">
          <div className="msh-card">
            <div className="msh-top-row">
              <button type="button" className="msh-ghost-btn" onClick={() => setPhase('design')}>
                <ArrowLeft size={14} /> {t.back}
              </button>
              {langBar}
            </div>
            <h2 className="msh-section-title"><Sparkles size={18} /> {t.comfortTitle}</h2>
            <p className="msh-subtitle">{t.comfortDesc}</p>

            <div className="msh-feat-grid">
              {COMFORT_FEATURES.map((f) => {
                const active = comfortPicks.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    className={`msh-feat-btn ${active ? 'is-active' : ''}`}
                    onClick={() => toggleComfortPick(f)}
                  >
                    {active && <Check size={13} />} {t.features[f]}
                  </button>
                );
              })}
            </div>

            <div className="msh-custom-row">
              <input
                type="text"
                className="msh-input"
                value={customComfort}
                onChange={(e) => setCustomComfort(e.target.value)}
                placeholder={t.customFeaturePlaceholder}
              />
              <button type="button" className="msh-btn msh-btn-soft" onClick={addCustomComfort}>
                {t.addBtn}
              </button>
            </div>

            <p className="msh-note"><strong>{comfortPicks.length}/5</strong> selected</p>

            <button type="button" className="msh-btn msh-btn-primary msh-full" onClick={() => setPhase('transfer')}>
              {t.nextTransferBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* REAL-LIFE TRANSFER */
  if (phase === 'transfer') {
    return (
      <div className={rootCls} lang={lang}>
        {twilightBg}
        <div className="msh-container msh-narrow">
          <div className="msh-card">
            <div className="msh-top-row">
              <button type="button" className="msh-ghost-btn" onClick={() => setPhase('comfort')}>
                <ArrowLeft size={14} /> {t.back}
              </button>
              {langBar}
            </div>
            <h2 className="msh-section-title"><HeartHandshake size={18} /> {t.transferTitle}</h2>
            <p className="msh-subtitle">{t.transferDesc}</p>

            <div className="msh-idea-list">
              {t.transferIdeas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  className={`msh-idea-btn ${realAction === idea ? 'is-active' : ''}`}
                  onClick={() => {
                    setRealAction(idea);
                    setCustomAction('');
                  }}
                >
                  {realAction === idea && <Check size={14} />} {idea}
                </button>
              ))}
            </div>

            <input
              type="text"
              className="msh-input"
              value={customAction}
              onChange={(e) => {
                setCustomAction(e.target.value);
                if (e.target.value.trim()) setRealAction('');
              }}
              placeholder={t.customActionPlaceholder}
            />

            <button
              type="button"
              className="msh-btn msh-btn-primary msh-full"
              onClick={() => {
                setPostComfort(preComfort);
                setPostOverwhelm(preOverwhelm);
                setPostSupported(preSupported);
                setPhase('post');
              }}
            >
              {t.postCheckBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* POST-CHECK */
  if (phase === 'post') {
    return (
      <div className={rootCls} lang={lang}>
        {twilightBg}
        <div className="msh-container msh-narrow">
          <div className="msh-card">
            <div className="msh-top-row">
              <span className="msh-brand">{t.title}</span>
              {langBar}
            </div>
            <h2 className="msh-section-title">{t.postTitle}</h2>
            <p className="msh-subtitle">{t.postDesc}</p>
            <HavenSlider label={t.comfortLbl} value={postComfort} onChange={setPostComfort} />
            <HavenSlider label={t.overwhelmLbl} value={postOverwhelm} onChange={setPostOverwhelm} />
            <HavenSlider label={t.supportedLbl} value={postSupported} onChange={setPostSupported} />
            <label className="msh-ref-lbl">
              {t.reflectionLabel}
              <textarea
                rows="3"
                className="msh-input"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder={t.reflectionPlaceholder}
              />
            </label>
            <button type="button" className="msh-btn msh-btn-primary msh-full" onClick={finalizeSpace}>
              <Lock size={15} /> {t.saveViewBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* REPORT */
  const actObj = store.actions.find((a) => a.id === reportData.actionId);
  return (
    <div className={rootCls} lang={lang}>
      {twilightBg}
      <div className="msh-container msh-narrow">
        <div className="msh-card">
          <div className="msh-top-row">
            <span className="msh-brand"><Home size={14} /> {t.summaryTitle}</span>
            {langBar}
          </div>
          <h2 className="msh-section-title">{reportData.name}</h2>

          <div className="msh-preview-wrap">
            <RoomCanvas
              envId={reportData.envId}
              wallId={reportData.wallId}
              isNight={reportData.isNight}
              glowLevel={reportData.glowLevel}
              items={reportData.items}
              selectedUid={null}
              onSelectUid={() => {}}
              onMoveItem={() => {}}
              interactive={false}
            />
          </div>

          <div className="msh-dash-grid">
            <div className="msh-dash-box"><span>{t.comfortLbl}</span><strong>{reportData.before.comfort} → {reportData.after.comfort}</strong></div>
            <div className="msh-dash-box"><span>{t.overwhelmLbl}</span><strong>{reportData.before.overwhelm} → {reportData.after.overwhelm}</strong></div>
            <div className="msh-dash-box"><span>{t.supportedLbl}</span><strong>{reportData.before.supported} → {reportData.after.supported}</strong></div>
          </div>

          {reportData.comfortPicks.length > 0 && (
            <div className="msh-top-feats">
              <small>{t.selectedComfort}</small>
              <div className="msh-chip-row">
                {reportData.comfortPicks.map((p) => (
                  <span key={p} className="msh-mini-chip">{t.features[p] || p}</span>
                ))}
              </div>
            </div>
          )}

          <div className="msh-transfer-card">
            <div>
              <strong><HeartHandshake size={15} /> {t.actionChosen}</strong>
              <p>{reportData.realAction}</p>
            </div>
            {actObj && (
              <button
                type="button"
                className={`msh-btn msh-btn-sm ${actObj.done ? 'msh-btn-primary' : 'msh-btn-soft'}`}
                onClick={() => toggleActionDone(actObj.id)}
              >
                {actObj.done && <Check size={14} />}
                {actObj.done ? t.completedToday : t.markCompleted}
              </button>
            )}
          </div>

          <p className="msh-note">{t.honestNote}</p>

          <div className="msh-footer-row">
            <div className="msh-top-right">
              <button type="button" className="msh-btn msh-btn-soft" onClick={() => setShowGallery(true)}>{t.galleryBtn}</button>
              <button type="button" className="msh-btn msh-btn-soft" onClick={() => setShowDash(true)}>{t.dashboardBtn}</button>
            </div>
            <button type="button" className="msh-btn msh-btn-primary" onClick={() => setPhase('intro')}>
              {t.designAnother}
            </button>
          </div>
        </div>
      </div>
      {galleryModal}
      {dashModal}
    </div>
  );
}
