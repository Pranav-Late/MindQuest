import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Palette,
  Languages,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Check,
  HeartHandshake,
  Image as ImageIcon,
  Lock,
} from 'lucide-react';
import { COLOUR_CONFIG, CMF_TEXT } from './colourTranslations';
import FeelingCanvas from './FeelingCanvas';
import BrainyMascot from '../../components/BrainyMascot';
import './ColourMyFeelings.css';

const STORAGE_PREFIX = 'mindquest_colour_feelings_v1_';

function loadGallery(user) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${user?.id || 'guest'}`);
    if (!raw) return { artworks: [], transfers: {} };
    const p = JSON.parse(raw);
    return {
      artworks: Array.isArray(p?.artworks) ? p.artworks : [],
      transfers: p?.transfers || {},
    };
  } catch {
    return { artworks: [], transfers: {} };
  }
}

function saveGallery(user, next) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${user?.id || 'guest'}`, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Colour My Feelings — MindQuest Creative Emotional Expression Studio
 * Category: Emotional Regulation
 */
export default function ColourMyFeelings({
  user = null,
  onComplete = null,
  onBack = null,
  initialLanguage = 'en',
}) {
  const [lang, setLang] = useState(
    COLOUR_CONFIG.languages.some((l) => l.id === initialLanguage) ? initialLanguage : 'en'
  );
  const [mode, setMode] = useState('mood');
  const [phase, setPhase] = useState('intro'); // intro | pre | studio | reflect | report
  const [showGallery, setShowGallery] = useState(false);

  const [store, setStore] = useState(() => loadGallery(user));
  useEffect(() => {
    setStore(loadGallery(user));
  }, [user]);

  // Check-in state
  const [selectedEmotions, setSelectedEmotions] = useState([]);
  const [customEmotion, setCustomEmotion] = useState('');
  const [preIntensity, setPreIntensity] = useState(5);
  const [preComfort, setPreComfort] = useState(3);
  const [postIntensity, setPostIntensity] = useState(5);
  const [postComfort, setPostComfort] = useState(3);
  const [helpful, setHelpful] = useState('little');

  // Artwork & reflections
  const [canvasStep, setCanvasStep] = useState(1); // 1 or 2 for transform mode
  const [art1Url, setArt1Url] = useState('');
  const [art2Url, setArt2Url] = useState('');
  const [title, setTitle] = useState('');
  const [reflections, setReflections] = useState(['', '', '', '']);
  const [reportData, setReportData] = useState(null);

  const studioStartRef = useRef(0);
  const t = CMF_TEXT[lang] || CMF_TEXT.en;
  const isDev = lang !== 'en';

  const toggleEmotion = (key) => {
    setSelectedEmotions((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const openStudio = () => {
    setCanvasStep(1);
    setArt1Url('');
    setArt2Url('');
    setTitle('');
    setReflections(['', '', '', '']);
    studioStartRef.current = Date.now();
    setPhase('studio');
  };

  const goReflect = () => {
    setPostIntensity(preIntensity);
    setPostComfort(preComfort);
    setPhase('reflect');
  };

  const handleSaveAndFinish = () => {
    const timeSec = Math.max(1, Math.round((Date.now() - studioStartRef.current) / 1000));
    const labels = [
      ...selectedEmotions.map((k) => t.emotions[k]),
      ...(customEmotion.trim() ? [customEmotion.trim()] : []),
    ];

    const entry = {
      id: `art-${Date.now()}`,
      date: new Date().toISOString(),
      mode,
      language: lang,
      title: title.trim() || t.modes[mode].name,
      emotions: labels,
      imageUrl: mode === 'transform' ? (art2Url || art1Url) : art1Url,
      beforeImageUrl: mode === 'transform' ? art1Url : null,
      reflections,
      before: { intensity: preIntensity, comfort: preComfort },
      after: { intensity: postIntensity, comfort: postComfort },
      helpful,
      timeSpentSec: timeSec,
    };

    const nextStore = {
      ...store,
      artworks: [entry, ...store.artworks].slice(0, 30),
    };
    setStore(nextStore);
    saveGallery(user, nextStore);

    const payload = {
      userId: user?.id ?? 'guest',
      user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
      gameId: COLOUR_CONFIG.gameId,
      gameName: t.title,
      gameTitle: 'Colour My Feelings',
      category: COLOUR_CONFIG.category,
      language: lang,
      mode,
      emotions: labels,
      before: entry.before,
      after: entry.after,
      helpful,
      durationSeconds: timeSec,
      timeTakenSeconds: timeSec,
      score: Math.min(100, 70 + (reflections.some((r) => r.trim()) ? 20 : 0) + (title.trim() ? 10 : 0)),
      completedAt: entry.date,
    };

    setReportData(entry);
    setPhase('report');
    if (typeof onComplete === 'function') onComplete(payload);
  };

  const deleteArtwork = (id) => {
    const next = { ...store, artworks: store.artworks.filter((a) => a.id !== id) };
    setStore(next);
    saveGallery(user, next);
  };

  const toggleTransfer = () => {
    const k = todayKey();
    const next = { ...store, transfers: { ...store.transfers, [k]: !store.transfers[k] } };
    setStore(next);
    saveGallery(user, next);
  };

  const progress = useMemo(() => {
    const days = new Set(store.artworks.map((a) => a.date.slice(0, 10))).size;
    const avgComfort =
      store.artworks.length > 0
        ? (
            store.artworks.reduce((s, a) => s + (a.after?.comfort || 0), 0) /
            store.artworks.length
          ).toFixed(1)
        : '—';
    return { count: store.artworks.length, days, avgComfort };
  }, [store.artworks]);

  const langBar = (
    <div className="cmf-lang-bar" role="group" aria-label="Language">
      <Languages size={14} />
      {COLOUR_CONFIG.languages.map((l) => (
        <button
          key={l.id}
          type="button"
          className={`cmf-lang-btn ${lang === l.id ? 'is-active' : ''}`}
          onClick={() => setLang(l.id)}
        >
          {l.nativeLabel}
        </button>
      ))}
    </div>
  );

  const galleryModal = showGallery && (
    <div className="cmf-modal-backdrop" role="dialog" aria-label={t.galleryTitle}>
      <div className="cmf-modal">
        <div className="cmf-top-row">
          <h3 className="cmf-modal-title"><Lock size={16} /> {t.galleryTitle}</h3>
          <button type="button" className="cmf-ghost-btn" onClick={() => setShowGallery(false)}>
            {t.close}
          </button>
        </div>
        <p className="cmf-note">{t.galleryPrivateNote}</p>

        <div className="cmf-prog-strip">
          <div><span>{t.artworksCount}</span><strong>{progress.count}</strong></div>
          <div><span>{t.daysCount}</span><strong>{progress.days}</strong></div>
          <div><span>{t.avgComfort}</span><strong>{progress.avgComfort}/5</strong></div>
        </div>

        {store.artworks.length === 0 ? (
          <p className="cmf-note">{t.galleryEmpty}</p>
        ) : (
          <div className="cmf-gallery-grid">
            {store.artworks.map((a) => (
              <div key={a.id} className="cmf-gal-card">
                {a.imageUrl && <img src={a.imageUrl} alt={a.title} className="cmf-gal-img" />}
                <div className="cmf-gal-meta">
                  <strong>{a.title}</strong>
                  <small>{a.date.slice(0, 10)}</small>
                  {a.emotions?.length > 0 && (
                    <div className="cmf-chip-row">
                      {a.emotions.map((em) => <span key={em} className="cmf-mini-chip">{em}</span>)}
                    </div>
                  )}
                  <button
                    type="button"
                    className="cmf-del-btn"
                    onClick={() => deleteArtwork(a.id)}
                  >
                    <Trash2 size={12} /> {t.deleteBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const bgArt = (
    <div className="cmf-bg-art" aria-hidden="true">
      <span className="cmf-blob b-1" />
      <span className="cmf-blob b-2" />
      <span className="cmf-blob b-3" />
      <span className="cmf-blob b-4" />
    </div>
  );

  const rootCls = `cmf-root ${isDev ? 'is-devanagari' : ''}`;

  /* INTRO */
  if (phase === 'intro') {
    return (
      <div className={rootCls} lang={lang}>
        {bgArt}
        <div className="cmf-container">
          <div className="cmf-card">
            <div className="cmf-top-row">
              <span className="cmf-brand"><Palette size={14} /> {t.brand}</span>
              <div className="cmf-top-right">
                {langBar}
                {onBack && (
                  <button type="button" className="cmf-ghost-btn" onClick={onBack}>
                    <ArrowLeft size={14} /> {t.backToMQ}
                  </button>
                )}
              </div>
            </div>

            <div className="cmf-hero-row">
              <BrainyMascot variant="painter" size={76} />
              <div>
                <h1 className="cmf-title">{t.title}</h1>
                <p className="cmf-subtitle">{t.subtitle}</p>
              </div>
            </div>
            <p className="cmf-meaning-pill">{t.meaningNote}</p>

            <h2 className="cmf-label">{t.modesLabel}</h2>
            <div className="cmf-mode-grid">
              {COLOUR_CONFIG.modes.map((mKey) => (
                <button
                  key={mKey}
                  type="button"
                  className={`cmf-mode-card ${mode === mKey ? 'is-active' : ''}`}
                  onClick={() => setMode(mKey)}
                >
                  <strong>{t.modes[mKey].name}</strong>
                  <small>{t.modes[mKey].short}</small>
                </button>
              ))}
            </div>

            <div className="cmf-footer-row">
              <button type="button" className="cmf-btn cmf-btn-soft" onClick={() => setShowGallery(true)}>
                <ImageIcon size={15} /> {t.galleryBtn} ({store.artworks.length})
              </button>
              <button type="button" className="cmf-btn cmf-btn-primary" onClick={() => setPhase('pre')}>
                {t.startBtn} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
        {galleryModal}
      </div>
    );
  }

  /* PRE-CHECK */
  if (phase === 'pre') {
    return (
      <div className={rootCls} lang={lang}>
        {bgArt}
        <div className="cmf-container cmf-narrow">
          <div className="cmf-card">
            <div className="cmf-top-row">
              <button type="button" className="cmf-ghost-btn" onClick={() => setPhase('intro')}>
                <ArrowLeft size={14} /> {t.back}
              </button>
              {langBar}
            </div>
            <h2 className="cmf-section-title">{t.preTitle}</h2>
            <p className="cmf-subtitle">{t.preDesc}</p>

            <div className="cmf-field">
              <label className="cmf-field-label">{t.currentEmotionLabel}</label>
              <div className="cmf-emotion-chips">
                {COLOUR_CONFIG.emotions.map((ek) => (
                  <button
                    key={ek}
                    type="button"
                    className={`cmf-emo-btn ${selectedEmotions.includes(ek) ? 'is-active' : ''}`}
                    onClick={() => toggleEmotion(ek)}
                  >
                    {t.emotions[ek]}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="cmf-input"
                value={customEmotion}
                onChange={(e) => setCustomEmotion(e.target.value)}
                placeholder={t.customEmotionPlaceholder}
              />
            </div>

            <div className="cmf-slider-box">
              <div className="cmf-slider-head"><span>{t.intensityLabel}</span><strong>{preIntensity}/10</strong></div>
              <input type="range" min="0" max="10" value={preIntensity} onChange={(e) => setPreIntensity(Number(e.target.value))} />
            </div>

            <div className="cmf-slider-box">
              <div className="cmf-slider-head"><span>{t.comfortLabel}</span><strong>{preComfort}/5</strong></div>
              <div className="cmf-rate-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`cmf-rate-btn ${preComfort === n ? 'is-active' : ''}`}
                    onClick={() => setPreComfort(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <button type="button" className="cmf-btn cmf-btn-primary cmf-full" onClick={openStudio}>
              <Palette size={16} /> {t.enterStudioBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ACTIVE PAINTING STUDIO */
  if (phase === 'studio') {
    const activeCanvasLabel =
      mode === 'transform'
        ? canvasStep === 1
          ? t.canvas1Label
          : t.canvas2Label
        : t.modes[mode].prompt;

    return (
      <div className={rootCls} lang={lang}>
        {bgArt}
        <div className="cmf-container cmf-wide">
          <div className="cmf-card cmf-studio-card">
            <div className="cmf-top-row">
              <div className="cmf-top-right">
                <button type="button" className="cmf-ghost-btn" onClick={() => setPhase('intro')}>
                  <ArrowLeft size={14} /> {t.back}
                </button>
                <span className="cmf-brand">{t.modes[mode].name}</span>
              </div>
              {langBar}
            </div>

            <div className="cmf-prompt-strip">
              <strong>{activeCanvasLabel}</strong>
              {selectedEmotions.length > 0 && (
                <div className="cmf-chip-row">
                  {selectedEmotions.map((k) => (
                    <span key={k} className="cmf-mini-chip">{t.emotions[k]}</span>
                  ))}
                  {customEmotion.trim() && <span className="cmf-mini-chip">{customEmotion.trim()}</span>}
                </div>
              )}
            </div>

            <FeelingCanvas
              key={`${mode}-${canvasStep}`}
              canvasKey={`${mode}-${canvasStep}`}
              t={t}
              initialDataUrl={canvasStep === 1 ? art1Url || null : art2Url || null}
              onSnapshot={(url) => {
                if (canvasStep === 1) setArt1Url(url);
                else setArt2Url(url);
              }}
            />

            <div className="cmf-studio-footer">
              <input
                type="text"
                className="cmf-input cmf-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.artworkTitlePlaceholder}
                aria-label={t.artworkTitleLabel}
              />
              {mode === 'transform' && canvasStep === 1 ? (
                <button type="button" className="cmf-btn cmf-btn-primary" onClick={() => setCanvasStep(2)}>
                  {t.nextCanvasBtn} <ArrowRight size={15} />
                </button>
              ) : (
                <button type="button" className="cmf-btn cmf-btn-primary" onClick={goReflect}>
                  {t.finishPaintBtn} <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* REFLECTION */
  if (phase === 'reflect') {
    return (
      <div className={rootCls} lang={lang}>
        {bgArt}
        <div className="cmf-container cmf-narrow">
          <div className="cmf-card">
            <div className="cmf-top-row">
              <span className="cmf-brand">{t.postTitle}</span>
              {langBar}
            </div>
            <p className="cmf-subtitle">{t.postDesc}</p>

            <div className="cmf-slider-box">
              <div className="cmf-slider-head"><span>{t.intensityLabel}</span><strong>{postIntensity}/10</strong></div>
              <input type="range" min="0" max="10" value={postIntensity} onChange={(e) => setPostIntensity(Number(e.target.value))} />
            </div>

            <div className="cmf-slider-box">
              <div className="cmf-slider-head"><span>{t.comfortLabel}</span><strong>{postComfort}/5</strong></div>
              <div className="cmf-rate-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`cmf-rate-btn ${postComfort === n ? 'is-active' : ''}`}
                    onClick={() => setPostComfort(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="cmf-field">
              <label className="cmf-field-label">{t.helpfulLabel}</label>
              <div className="cmf-emotion-chips">
                {t.helpfulOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`cmf-emo-btn ${helpful === opt.id ? 'is-active' : ''}`}
                    onClick={() => setHelpful(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {t.reflectQs.map((q, idx) => (
              <label key={idx} className="cmf-ref-q">
                <span>{q}</span>
                <textarea
                  rows="2"
                  className="cmf-textarea"
                  value={reflections[idx]}
                  onChange={(e) =>
                    setReflections((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                />
              </label>
            ))}

            <button type="button" className="cmf-btn cmf-btn-primary cmf-full" onClick={handleSaveAndFinish}>
              <Lock size={15} /> {t.saveBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* REPORT */
  const triedToday = Boolean(store.transfers[todayKey()]);
  const helpfulTxt = t.helpfulOptions.find((o) => o.id === reportData.helpful)?.label;

  return (
    <div className={rootCls} lang={lang}>
      {bgArt}
      <div className="cmf-container cmf-narrow">
        <div className="cmf-card">
          <div className="cmf-top-row">
            <span className="cmf-brand"><Palette size={14} /> {t.summaryTitle}</span>
            {langBar}
          </div>

          <h2 className="cmf-section-title">{reportData.title}</h2>

          {reportData.beforeImageUrl ? (
            <div className="cmf-two-art">
              <div><small>{t.canvas1Label}</small><img src={reportData.beforeImageUrl} alt="Before" /></div>
              <div><small>{t.canvas2Label}</small><img src={reportData.imageUrl} alt="After" /></div>
            </div>
          ) : (
            reportData.imageUrl && (
              <img src={reportData.imageUrl} alt={reportData.title} className="cmf-report-img" />
            )
          )}

          <div className="cmf-prog-strip">
            <div><span>{t.intensityCompare}</span><strong>{reportData.before.intensity} → {reportData.after.intensity}</strong></div>
            <div><span>{t.comfortCompare}</span><strong>{reportData.before.comfort} → {reportData.after.comfort}/5</strong></div>
            <div><span>{t.timeSpent}</span><strong>{reportData.timeSpentSec}{t.sec}</strong></div>
          </div>
          <p className="cmf-note"><strong>{t.awarenessLabel}:</strong> {helpfulTxt}</p>

          <div className="cmf-transfer-box">
            <div>
              <strong><HeartHandshake size={15} /> {t.transferTitle}</strong>
              <p>{t.transferText}</p>
            </div>
            <button type="button" className={`cmf-btn cmf-btn-sm ${triedToday ? 'cmf-btn-primary' : 'cmf-btn-soft'}`} onClick={toggleTransfer}>
              {triedToday && <Check size={14} />}
              {triedToday ? t.markedTried : t.markTried}
            </button>
          </div>

          <p className="cmf-note">{t.honestNote}</p>

          <div className="cmf-footer-row">
            <button type="button" className="cmf-btn cmf-btn-soft" onClick={() => setShowGallery(true)}>
              <ImageIcon size={15} /> {t.galleryBtn}
            </button>
            <div className="cmf-top-right">
              <button type="button" className="cmf-btn cmf-btn-soft" onClick={() => setPhase('intro')}>
                {t.changeMode}
              </button>
              <button type="button" className="cmf-btn cmf-btn-primary" onClick={openStudio}>
                {t.paintAgain}
              </button>
            </div>
          </div>
        </div>
      </div>
      {galleryModal}
    </div>
  );
}
