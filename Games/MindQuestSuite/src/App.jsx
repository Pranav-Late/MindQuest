import React, { useState } from 'react';
import {
  Calculator,
  GitFork,
  Search,
  ShoppingBasket,
  Flower2,
  Wind,
  Palette,
  Home,
} from 'lucide-react';
import MathMeteor from './games/MathMeteor';
import LogicCircuit from './games/LogicCircuit';
import DetectivesCase from './games/DetectivesCase';
import MarketMaster from './games/MarketMaster';
import WordBurst from './games/WordBurst';
import BreatheAndBloom from './games/BreatheAndBloom';
import ColourMyFeelings from './games/ColourMyFeelings';
import MySafeHaven from './games/MySafeHaven';
import {
  loadPointsLedger,
  recordGamePoints,
  getLevelInfo,
} from './components/mindquestPoints';

const DEMO_USER = { id: 'local-preview', name: 'Player' };

/**
 * Lightweight integration harness for previewing all standalone MindQuest
 * game components grouped by category and inspecting their onComplete payload.
 * Drop each folder in src/games/ directly into your host MindQuest app.
 */
export default function App() {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const requestedGame = params?.get('game');
  const isEmbed = params?.get('embed') === '1';
  const validGameIds = new Set([
    'breathe-and-bloom',
    'colour-my-feelings',
    'my-safe-haven',
    'word-burst',
    'detectives-case',
    'market-master',
    'math-meteor',
    'logic-circuit',
  ]);
  const initialGame = requestedGame && validGameIds.has(requestedGame) ? requestedGame : 'colour-my-feelings';

  const [activeGame, setActiveGame] = useState(initialGame);
  const [lastResult, setLastResult] = useState(null);
  const [ledger, setLedger] = useState(() => loadPointsLedger(DEMO_USER));
  const [pointsToast, setPointsToast] = useState(null);
  const [showPointsModal, setShowPointsModal] = useState(false);

  React.useEffect(() => {
    const syncFromUrl = () => {
      const next = new URLSearchParams(window.location.search).get('game');
      if (next && validGameIds.has(next)) {
        setActiveGame(next);
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const handleComplete = (result) => {
    setLastResult(result);
    const { ledger: updated, latestEntry } = recordGamePoints(DEMO_USER, result);
    setLedger(updated);
    setPointsToast(latestEntry);
    window.setTimeout(() => setPointsToast(null), 5000);
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: 'mq:gameComplete', payload: { result, latestEntry, ledger: updated } },
        window.location.origin
      );
    }
    console.info('[MindQuest onComplete + points]', result, latestEntry);
  };

  const levelInfo = getLevelInfo(ledger.totalPoints);

  const games = [
    { id: 'breathe-and-bloom', label: 'Breathe & Bloom', category: 'Emotional Regulation', Icon: Wind, color: '#436a55', soft: '#e4efe8' },
    { id: 'colour-my-feelings', label: 'Colour My Feelings', category: 'Emotional Regulation', Icon: Palette, color: '#6b5a94', soft: '#efeaf9' },
    { id: 'my-safe-haven', label: 'My Safe Haven', category: 'Emotional Regulation', Icon: Home, color: '#6b4a35', soft: '#efe5d6' },
    { id: 'word-burst', label: 'Word Burst', category: 'Speech & Fluency', Icon: Flower2, color: '#4a7c5f', soft: '#e0eee3' },
    { id: 'detectives-case', label: "The Detective's Case", category: 'Reasoning & Maths', Icon: Search, color: '#8c2332', soft: '#f4dee1' },
    { id: 'market-master', label: 'Market Master', category: 'Reasoning & Maths', Icon: ShoppingBasket, color: '#0e8a57', soft: '#d4f5e4' },
    { id: 'math-meteor', label: 'Math Meteor', category: 'Reasoning & Maths', Icon: Calculator, color: '#b8730a', soft: '#fff0d1' },
    { id: 'logic-circuit', label: 'Logic Circuit', category: 'Reasoning & Maths', Icon: GitFork, color: '#1461a8', soft: '#e0eef9' },
  ];

  const categories = ['Emotional Regulation', 'Speech & Fluency', 'Reasoning & Maths'];

  return (
    <div style={{ minHeight: '100vh', background: '#f6f4ef', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      {!isEmbed && (
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: '10px 16px',
          borderBottom: '1px solid #dfdcd3',
          background: '#ffffff',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 13.5, color: '#1f2933' }}>
          MindQuest Preview
        </span>
        <button
          type="button"
          onClick={() => setShowPointsModal((v) => !v)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px',
            borderRadius: 999,
            border: '1.5px solid #e6b84c',
            background: '#fff7d9',
            color: '#7a5400',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          ★ {ledger.totalPoints} pts · Lv.{levelInfo.level}
        </button>
        {categories.map((cat) => (
          <div key={cat} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#829ab1', marginLeft: 4 }}>
              {cat}
            </span>
            {games
              .filter((g) => g.category === cat)
              .map(({ id, label, Icon, color, soft }) => {
                const active = activeGame === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveGame(id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '6px 12px',
                      borderRadius: 999,
                      border: `1.5px solid ${active ? color : '#dfdcd3'}`,
                      background: active ? soft : '#ffffff',
                      color: active ? color : '#52606d',
                      fontWeight: 600,
                      fontSize: 12.5,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={13} />
                    {label}
                  </button>
                );
              })}
          </div>
        ))}
      </header>
      )}

      {pointsToast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 999,
            background: '#1f2933',
            color: '#fffaf0',
            padding: '12px 18px',
            borderRadius: 14,
            boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          ★ +{pointsToast.pointsEarned} MindQuest pts · {pointsToast.gameTitle}
          <div style={{ fontSize: 11, color: '#ffd97a', marginTop: 2 }}>{pointsToast.breakdown}</div>
        </div>
      )}

      {showPointsModal && (
        <div
          onClick={() => setShowPointsModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20, 24, 30, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 998,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 18,
              padding: 20,
              width: '100%',
              maxWidth: 440,
              maxHeight: '75vh',
              overflowY: 'auto',
              border: '1.5px solid #dfdcd3',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>MindQuest Points Ledger</strong>
              <button type="button" onClick={() => setShowPointsModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 600 }}>Close</button>
            </div>
            <div style={{ fontSize: 13, color: '#52606d', marginBottom: 12 }}>
              Level {levelInfo.level} · <strong>{ledger.totalPoints} total pts</strong> ({levelInfo.currentInLevel}/250 to next level)
            </div>
            <div style={{ height: 8, background: '#ece9e1', borderRadius: 999, overflow: 'hidden', marginBottom: 14 }}>
              <div style={{ height: '100%', width: `${levelInfo.pct}%`, background: '#e6b84c' }} />
            </div>
            {ledger.entries.length === 0 ? (
              <p style={{ fontSize: 13, color: '#7b8794', margin: 0 }}>Finish any game to earn MindQuest points!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ledger.entries.slice(0, 12).map((e) => (
                  <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '8px 10px', borderRadius: 10, background: '#f8f6f1', fontSize: 12.5 }}>
                    <div>
                      <strong>{e.gameTitle}</strong>
                      <div style={{ fontSize: 11, color: '#7b8794' }}>{e.breakdown}</div>
                    </div>
                    <strong style={{ color: '#9c6a00' }}>+{e.pointsEarned}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <main>
        {activeGame === 'breathe-and-bloom' && (
          <BreatheAndBloom user={DEMO_USER} onComplete={handleComplete} />
        )}
        {activeGame === 'colour-my-feelings' && (
          <ColourMyFeelings user={DEMO_USER} onComplete={handleComplete} />
        )}
        {activeGame === 'my-safe-haven' && (
          <MySafeHaven user={DEMO_USER} onComplete={handleComplete} />
        )}
        {activeGame === 'word-burst' && (
          <WordBurst user={DEMO_USER} onComplete={handleComplete} />
        )}
        {activeGame === 'detectives-case' && (
          <DetectivesCase user={DEMO_USER} onComplete={handleComplete} />
        )}
        {activeGame === 'market-master' && (
          <MarketMaster user={DEMO_USER} onComplete={handleComplete} />
        )}
        {activeGame === 'math-meteor' && (
          <MathMeteor user={DEMO_USER} onComplete={handleComplete} />
        )}
        {activeGame === 'logic-circuit' && (
          <LogicCircuit user={DEMO_USER} onComplete={handleComplete} />
        )}
      </main>

      {!isEmbed && lastResult && (
        <details
          style={{
            maxWidth: 680,
            margin: '12px auto 24px',
            padding: '10px 14px',
            background: '#ffffff',
            border: '1px solid #dfdcd3',
            borderRadius: 12,
            fontSize: 12,
            color: '#52606d',
          }}
        >
          <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
            Last onComplete payload ({lastResult.gameId} · Score: {lastResult.score})
          </summary>
          <pre style={{ overflowX: 'auto', margin: '8px 0 0', fontSize: 11 }}>
            {JSON.stringify(lastResult, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}
