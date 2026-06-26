// section-themes.jsx — four full app-shell skins, one consistent layout
// Depends on shared.jsx (THEMES, Icon, gridBg, CircuitScene)

function ThShellChip({ t, children, active }) {
  return (
    <span style={{
      fontFamily: t.bodyFont, fontSize: 12, fontWeight: 600, padding: '4px 10px',
      borderRadius: 999, background: active ? t.accent : 'transparent',
      color: active ? t.accentInk : t.inkSoft, border: `1px solid ${active ? t.accent : t.panelBorder}`,
      whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

function ThIconBtn({ t, name, primary, label }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6, height: 34, padding: label ? '0 14px' : 0,
      width: label ? 'auto' : 34, justifyContent: 'center',
      borderRadius: t.btnRadius, background: primary ? t.accent : 'transparent',
      color: primary ? t.accentInk : t.inkSoft,
      border: primary ? 'none' : `1px solid transparent`,
      boxShadow: primary ? t.shadow : 'none',
      fontFamily: t.bodyFont, fontSize: 13, fontWeight: 700,
    }}>
      <Icon name={name} size={17}></Icon>{label}
    </div>
  );
}

function ThPartCard({ t, label, sub, children }) {
  return (
    <div style={{
      background: t.id === 'notebook' ? 'transparent' : t.canvas,
      border: `1px solid ${t.panelBorder}`, borderRadius: t.btnRadius,
      padding: '10px 6px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
      boxShadow: t.id === 'workbench' ? t.shadow : 'none',
    }}>
      <div style={{ height: 44, display: 'flex', alignItems: 'center' }}>{children}</div>
      <div style={{ fontFamily: t.bodyFont, fontSize: 11.5, fontWeight: 700, color: t.ink, textAlign: 'center', lineHeight: 1.15 }}>
        {label}
        {sub && <div style={{ fontWeight: 500, color: t.inkSoft, fontSize: 10, fontFamily: t.monoFont }}>{sub}</div>}
      </div>
    </div>
  );
}

function ThLogo({ t, size = 22 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: size + 8, height: size + 8, borderRadius: (size + 8) * 0.32, background: t.accent,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: t.accentInk, fontFamily: t.headFont, fontWeight: 800, fontSize: size * 0.82,
      }}>Ω</div>
      <span style={{ fontFamily: t.headFont, fontWeight: 700, fontSize: size * 0.85, color: t.ink, letterSpacing: t.id === 'notebook' ? 0 : -0.3 }}>OhmBase</span>
    </div>
  );
}

function ThemeShell({ theme }) {
  const t = theme;
  const parts = [
    { label: 'Arduino Uno', sub: 'board', art: <svg viewBox="0 0 300 210" width="58"><UnoArt></UnoArt></svg> },
    { label: 'LED', sub: '5mm', art: <svg viewBox="-22 -36 44 86" width="22"><LedArt></LedArt></svg> },
    { label: 'Resistor', sub: '220Ω', art: <svg viewBox="-48 -16 96 32" width="54"><ResistorArt></ResistorArt></svg> },
    { label: 'Button', sub: 'tactile', art: <svg viewBox="-38 -32 76 64" width="42"><ButtonArt></ButtonArt></svg> },
    { label: 'Potentiometer', sub: '10kΩ', art: <svg viewBox="-28 -28 56 70" width="34"><PotArt></PotArt></svg> },
    { label: '9V Battery', sub: 'power', art: <svg viewBox="-30 -48 60 96" width="26"><BatteryArt></BatteryArt></svg> },
  ];
  return (
    <div style={{ width: 1440, height: 900, background: t.bg, display: 'flex', flexDirection: 'column', fontFamily: t.bodyFont, overflow: 'hidden' }}>
      {/* ---- top bar ---- */}
      <div style={{
        height: 56, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px',
        background: t.panel, borderBottom: `1px solid ${t.panelBorder}`, flexShrink: 0,
      }}>
        <ThLogo t={t}></ThLogo>
        <div style={{ width: 1, height: 24, background: t.panelBorder }}></div>
        <span style={{ fontSize: 13.5, fontWeight: 600, color: t.ink }}>Night-light circuit</span>
        <span style={{ fontSize: 11.5, color: t.inkSoft, fontFamily: t.monoFont }}>saved</span>
        <div style={{ flex: 1 }}></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <ThIconBtn t={t} name="undo"></ThIconBtn>
          <ThIconBtn t={t} name="search"></ThIconBtn>
        </div>
        <div style={{
          display: 'flex', border: `1px solid ${t.panelBorder}`, borderRadius: t.btnRadius, overflow: 'hidden',
          fontSize: 12.5, fontWeight: 700,
        }}>
          <div style={{ padding: '7px 14px', background: t.accentSoft, color: t.ink }}>Realistic</div>
          <div style={{ padding: '7px 14px', color: t.inkSoft }}>Schematic</div>
        </div>
        <ThIconBtn t={t} name="play" primary label="Simulate"></ThIconBtn>
        <ThIconBtn t={t} name="export"></ThIconBtn>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* ---- left palette ---- */}
        <div style={{ width: 244, background: t.panel, borderRight: `1px solid ${t.panelBorder}`, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 10px',
            border: `1px solid ${t.panelBorder}`, borderRadius: t.btnRadius, color: t.inkSoft, fontSize: 13,
            background: t.id === 'calm' ? t.bg : 'transparent',
          }}>
            <Icon name="search" size={15}></Icon>Search 24 parts…
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <ThShellChip t={t} active>All</ThShellChip>
            <ThShellChip t={t}>Boards</ThShellChip>
            <ThShellChip t={t}>Output</ThShellChip>
            <ThShellChip t={t}>Input</ThShellChip>
            <ThShellChip t={t}>Sensors</ThShellChip>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {parts.map((p) => <ThPartCard key={p.label} t={t} label={p.label} sub={p.sub}>{p.art}</ThPartCard>)}
          </div>
          <div style={{ marginTop: 'auto', fontSize: 12, color: t.inkSoft, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <Icon name="book" size={15}></Icon>Starter projects
            <span style={{ marginLeft: 'auto' }}><Icon name="chevR" size={13}></Icon></span>
          </div>
        </div>

        {/* ---- canvas ---- */}
        <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircuitScene width={690}></CircuitScene>
          </div>
          {/* zoom controls */}
          <div style={{
            position: 'absolute', left: 14, bottom: 14, display: 'flex', flexDirection: 'column',
            background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: t.btnRadius, boxShadow: t.shadow, color: t.inkSoft,
          }}>
            <div style={{ padding: 8 }}><Icon name="plus" size={15}></Icon></div>
            <div style={{ padding: '4px 8px', fontSize: 11, fontFamily: t.monoFont, textAlign: 'center', color: t.ink }}>100%</div>
            <div style={{ padding: 8 }}><Icon name="minus" size={15}></Icon></div>
          </div>
          {/* tool rail */}
          <div style={{
            position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: 12,
            display: 'flex', gap: 2, padding: 4, background: t.panel, border: `1px solid ${t.panelBorder}`,
            borderRadius: t.btnRadius + 2, boxShadow: t.shadow,
          }}>
            {['cursor', 'hand', 'wire', 'text', 'probe'].map((n, i) => (
              <div key={n} style={{
                width: 36, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: t.btnRadius - 2, background: i === 0 ? t.accentSoft : 'transparent',
                color: i === 0 ? t.ink : t.inkSoft,
              }}><Icon name={n} size={17}></Icon></div>
            ))}
          </div>
          {/* AI prompt bar (bottom, docked) */}
          <div style={{
            position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 16, width: 560,
            background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: t.radius,
            boxShadow: t.id === 'notebook' ? '0 2px 0 ' + t.panelBorder : '0 6px 24px rgba(70,50,20,0.13)',
            padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ color: t.accent }}><Icon name="spark" size={18} fill="currentColor" sw={0}></Icon></span>
            <span style={{ fontSize: 13.5, color: t.inkSoft }}>Add a photoresistor so the LED turns on in the dark…</span>
            <div style={{ marginLeft: 'auto', width: 32, height: 32, borderRadius: t.btnRadius, background: t.accent, color: t.accentInk, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="send" size={15}></Icon>
            </div>
          </div>
        </div>

        {/* ---- right inspector ---- */}
        <div style={{ width: 256, background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontFamily: t.headFont, fontSize: 14, fontWeight: 700, color: t.ink }}>LED · D13</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, border: `1px solid ${t.panelBorder}`, borderRadius: t.btnRadius, background: t.canvas }}>
            <svg viewBox="-22 -36 44 86" width="20"><LedArt></LedArt></svg>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: t.ink }}>Red LED, 5 mm</div>
              <div style={{ fontSize: 11, color: t.inkSoft, fontFamily: t.monoFont }}>forward 2.0 V · 20 mA</div>
            </div>
          </div>
          {[['Label', 'LED1'], ['Color', 'Red'], ['Connected to', 'D13 via R1 220Ω']].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: t.inkSoft, textTransform: 'uppercase', letterSpacing: 0.6 }}>{k}</span>
              <div style={{ height: 32, display: 'flex', alignItems: 'center', padding: '0 10px', border: `1px solid ${t.panelBorder}`, borderRadius: t.btnRadius, fontSize: 12.5, color: t.ink, fontFamily: k === 'Connected to' ? t.monoFont : t.bodyFont }}>{v}</div>
            </div>
          ))}
          <div style={{ marginTop: 'auto', padding: 12, borderRadius: t.btnRadius, background: t.accentSoft, fontSize: 12, lineHeight: 1.5, color: t.ink }}>
            <b style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="spark" size={13}></Icon>Why the resistor?</b>
            R1 limits current so LED1 stays under its 20 mA rating.
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionThemes() {
  return (
    <DCSection id="themes" title="1 · Visual theme directions" subtitle="Same layout, four skins — judge color, type, texture and tone. Pick one (or a mix) to carry into the interactive prototype.">
      {Object.values(THEMES).map((t) => (
        <DCArtboard key={t.id} id={'theme-' + t.id} label={t.name} width={1440} height={900}>
          <ThemeShell theme={t}></ThemeShell>
        </DCArtboard>
      ))}
    </DCSection>
  );
}

Object.assign(window, { SectionThemes, ThLogo, ThIconBtn, ThShellChip, ThPartCard, ThemeShell });
