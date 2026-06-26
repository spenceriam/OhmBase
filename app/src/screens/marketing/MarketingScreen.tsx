import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../theme/ThemeProvider';
import { Wordmark } from '../../theme/Wordmark';
import { Button } from '../../ui/Button';

// BUILD_SPEC §6 — minimal, one tight scroll: nav · hero · how-it-works · dark CTA.
export function MarketingScreen() {
  const t = useTheme();
  const navigate = useNavigate();
  const open = () => navigate('/workspace');

  return (
    <div style={{ minHeight: '100%', background: t.bg, color: t.ink }}>
      {/* Top nav */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 32px',
          maxWidth: 1100,
          margin: '0 auto',
        }}
      >
        <Wordmark size={22} />
        <Button variant="outline" onClick={open}>
          Open OhmBase
        </Button>
      </nav>

      {/* Hero */}
      <header
        style={{
          textAlign: 'center',
          padding: '96px 24px 72px',
          maxWidth: 820,
          margin: '0 auto',
        }}
      >
        <h1
          style={{
            fontFamily: t.head,
            fontWeight: 800,
            fontSize: 46,
            lineHeight: 1.08,
            letterSpacing: -1,
            margin: '0 0 18px',
          }}
        >
          Describe a circuit. OhmBase wires it <span style={{ color: t.accent }}>correctly.</span>
        </h1>
        <p style={{ fontSize: 17, color: t.inkSoft, margin: '0 auto 28px', maxWidth: 560 }}>
          Real parts, real wiring conventions, and matching Arduino code — from a plain-language
          idea. Approachable for beginners, precise for experts.
        </p>
        <Button variant="primary" style={{ padding: '14px 26px', fontSize: 15 }} onClick={open}>
          Get started
        </Button>
        <div className="ob-mono" style={{ marginTop: 18, fontSize: 12, color: t.faint }}>
          Runs in your browser · exports real Arduino sketches
        </div>
      </header>

      {/* How it works */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 1,
          background: t.panelBorder,
          border: `1px solid ${t.panelBorder}`,
          maxWidth: 1000,
          margin: '0 auto 96px',
        }}
      >
        {[
          { n: '1', title: 'Describe it', body: 'Tell OhmBase what you want to build, in plain words.' },
          { n: '2', title: 'OhmBase wires it', body: 'It picks real parts and connects them — checked, not guessed.' },
          { n: '3', title: 'Test and build', body: 'Simulate it, copy the code, and wire it on real hardware.' },
        ].map((c) => (
          <div key={c.n} style={{ background: t.panel, padding: '28px 24px' }}>
            <div
              className="ob-mono"
              style={{ color: t.accent, fontWeight: 600, fontSize: 13, marginBottom: 10 }}
            >
              {c.n}
            </div>
            <div style={{ fontFamily: t.head, fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
              {c.title}
            </div>
            <div style={{ color: t.inkSoft, fontSize: 14, lineHeight: 1.5 }}>{c.body}</div>
          </div>
        ))}
      </section>

      {/* Final CTA */}
      <section style={{ background: t.ink, color: '#FAF6EE', padding: '64px 24px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: t.head, fontWeight: 800, fontSize: 28, margin: '0 0 22px' }}>
          Build your first circuit in a minute.
        </h2>
        <Button variant="primary" style={{ padding: '14px 26px', fontSize: 15 }} onClick={open}>
          Get started
        </Button>
        <footer
          style={{
            marginTop: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            maxWidth: 1000,
            margin: '56px auto 0',
            opacity: 0.7,
            fontSize: 13,
          }}
        >
          <span style={{ filter: 'invert(1) grayscale(1) brightness(2)' }}>
            <Wordmark size={18} />
          </span>
          <span className="ob-mono">© 2026 OhmBase</span>
        </footer>
      </section>
    </div>
  );
}
