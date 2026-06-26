import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Board, ProjectDocument, ProjectSummary } from '@ohmbase/netlist';
import { useTheme } from '../../theme/ThemeProvider';
import { Wordmark } from '../../theme/Wordmark';
import { Button } from '../../ui/Button';
import { Icon } from '../../theme/icons';
import { useGhostText } from '../../lib/useGhostText';
import { deriveProjectName } from '../../lib/projectName';
import { indexedDbStore } from '../../persistence/indexeddb';
import { BOARD_OPTIONS, newProject, seedProjects } from '../../data/demoProject';
import { StarterGallery } from '../../features/starter-gallery/StarterGallery';

const EXAMPLES = [
  'A button that lights an LED while held',
  'Blink an LED on pin 13 every second',
  'Read a potentiometer and dim an LED',
  'Sound a buzzer when a button is pressed',
];

function fmtDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function WorkspaceScreen() {
  const t = useTheme();
  const navigate = useNavigate();
  const ghost = useGhostText(EXAMPLES);

  const [name, setName] = useState('');
  const [nameEdited, setNameEdited] = useState(false);
  const [desc, setDesc] = useState('');
  const [board, setBoard] = useState<Board>('arduino_uno_r3');
  const [error, setError] = useState('');
  const [recents, setRecents] = useState<ProjectSummary[]>([]);
  const [showGallery, setShowGallery] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      let list = await indexedDbStore.list();
      if (list.length === 0) {
        for (const d of seedProjects()) await indexedDbStore.put(d);
        list = await indexedDbStore.list();
      }
      if (alive) setRecents(list);
    })();
    return () => {
      alive = false;
    };
  }, []);

  function onDesc(value: string) {
    setDesc(value);
    if (!nameEdited) setName(deriveProjectName(value));
    if (error) setError('');
  }

  async function open(doc: ProjectDocument) {
    await indexedDbStore.put(doc);
    navigate(`/editor/${doc.id}`);
  }

  function build() {
    if (!name.trim()) {
      setError('Name your project first.');
      return;
    }
    // Create the project with the chosen board + description; the editor generates it on open.
    void open(newProject(name, board, desc));
  }

  function blank() {
    void open(newProject(name || 'Untitled', board, ''));
  }

  return (
    <div style={{ minHeight: '100%', background: t.bg, color: t.ink }}>
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 32px',
          borderBottom: `1px solid ${t.panelBorder}`,
        }}
      >
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', padding: 0 }} aria-label="Home">
          <Wordmark size={20} />
        </button>
        <span className="ob-mono" style={{ fontSize: 12, color: t.faint }}>
          Projects are saved in this browser
        </span>
      </nav>

      <main style={{ maxWidth: 760, margin: '0 auto', padding: '56px 24px 80px' }}>
        <h1 style={{ fontFamily: t.head, fontWeight: 800, fontSize: 24, margin: '0 0 8px' }}>
          Welcome back. What are we building today?
        </h1>
        <p style={{ color: t.inkSoft, fontSize: 15, margin: '0 0 28px', maxWidth: 560 }}>
          Describe a circuit and OhmBase places real parts, wires them correctly, and writes the
          matching Arduino code.
        </p>

        <div style={{ background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadow, padding: 18 }}>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameEdited(true);
              if (error) setError('');
            }}
            placeholder="Project name"
            style={{
              width: '100%',
              border: 'none',
              borderBottom: `1px solid ${error ? t.err : t.panelBorder}`,
              padding: '6px 2px 10px',
              fontSize: 15,
              fontWeight: 600,
              outline: 'none',
              background: 'transparent',
              color: t.ink,
            }}
          />
          <textarea
            value={desc}
            onChange={(e) => onDesc(e.target.value)}
            placeholder={ghost || 'Describe your circuit…'}
            rows={3}
            style={{
              width: '100%',
              border: 'none',
              resize: 'none',
              padding: '12px 2px',
              fontSize: 15,
              outline: 'none',
              background: 'transparent',
              color: t.ink,
              fontFamily: t.body,
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: t.bg,
                border: `1px solid ${t.panelBorder}`,
                padding: '8px 12px',
                fontSize: 13,
                color: t.ink,
              }}
            >
              <Icon name="chip" size={15} />
              <select
                value={board}
                onChange={(e) => setBoard(e.target.value as Board)}
                style={{ border: 'none', background: 'transparent', fontSize: 13, color: t.ink, outline: 'none', cursor: 'pointer' }}
              >
                {BOARD_OPTIONS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <Button variant="primary" onClick={build}>
              Build it
            </Button>
          </div>
          {error && (
            <div style={{ color: t.err, fontSize: 13, marginTop: 10 }}>{error}</div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <Button variant="outline" onClick={blank}>
            Blank canvas
          </Button>
          <Button variant="ghost" onClick={() => setShowGallery(true)}>
            Starter gallery
          </Button>
        </div>

        <h2
          className="ob-mono"
          style={{ marginTop: 48, fontSize: 12, letterSpacing: 0.8, color: t.inkSoft, textTransform: 'uppercase' }}
        >
          Recent projects
        </h2>
        <div style={{ border: `1px solid ${t.panelBorder}`, marginTop: 10 }}>
          {recents.length === 0 && (
            <div style={{ padding: '16px', color: t.faint, fontSize: 14 }}>No projects yet.</div>
          )}
          {recents.map((r, i) => (
            <button
              key={r.id}
              onClick={() => navigate(`/editor/${r.id}`)}
              style={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'left',
                background: t.panel,
                border: 'none',
                borderTop: i === 0 ? 'none' : `1px solid ${t.panelBorder}`,
                padding: '14px 16px',
              }}
            >
              <span style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</span>
              <span className="ob-mono" style={{ color: t.faint, fontSize: 12 }}>
                {fmtDate(r.modifiedAt)}
              </span>
            </button>
          ))}
        </div>
      </main>

      {showGallery && <StarterGallery onClose={() => setShowGallery(false)} onPick={(doc) => void open(doc)} />}
    </div>
  );
}
