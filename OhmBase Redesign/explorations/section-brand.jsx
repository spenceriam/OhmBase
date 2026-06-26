// section-brand.jsx — wordmark options, type pairings, accent palettes
// Depends on shared.jsx

function BrandFrame({ bg = '#FBF8F1', children }) {
  return (
    <div style={{ width: '100%', height: '100%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </div>
  );
}

/* ---- wordmark options ---- */
function WordmarkTile() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 54, height: 54, borderRadius: 17, background: '#C25E3E', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(160,70,30,0.25)' }}>
        <span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 800, fontSize: 32, color: '#fff', marginTop: -2 }}>Ω</span>
      </div>
      <span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: 34, color: '#3B3630', letterSpacing: -0.8 }}>OhmBase</span>
    </div>
  );
}
function WordmarkLigature() {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline' }}>
      <span style={{ fontFamily: "'Newsreader', serif", fontWeight: 600, fontSize: 46, color: '#1D6A6A' }}>Ω</span>
      <span style={{ fontFamily: "'Newsreader', serif", fontWeight: 600, fontSize: 44, color: '#2B2A24', letterSpacing: -0.5 }}>hmBase</span>
    </div>
  );
}
function WordmarkWire() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <span style={{ fontFamily: "'Schibsted Grotesk', sans-serif", fontWeight: 700, fontSize: 38, color: '#33322E', letterSpacing: -0.5 }}>ohmbase</span>
      <svg width="210" height="22" viewBox="0 0 210 22">
        <path d="M4 10 H70 C86 10 86 16 102 16 C118 16 118 10 134 10 H196" fill="none" stroke="#B06A24" strokeWidth="3.5" strokeLinecap="round"></path>
        <circle cx="4" cy="10" r="4.5" fill="#B06A24"></circle>
        <circle cx="202" cy="10" r="4.5" fill="none" stroke="#B06A24" strokeWidth="3"></circle>
      </svg>
    </div>
  );
}
function WordmarkBands() {
  const bands = ['#C0392B', '#E0A23C', '#5E7D54', '#3B3B3B'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 64, height: 30, borderRadius: 15, background: '#E8C9A0', border: '1.5px solid #C7A87E', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
        {bands.map((c) => <div key={c} style={{ width: 6, height: 30, background: c, opacity: 0.95 }}></div>)}
      </div>
      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, fontSize: 30, color: '#3E3424', letterSpacing: 1 }}>OHMBASE</span>
    </div>
  );
}

/* ---- type pairing card ---- */
function TypeCard({ head, body, mono, name, note }) {
  return (
    <div style={{ width: '100%', height: '100%', background: '#FFFFFF', padding: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontFamily: mono, fontSize: 11, color: '#A39A8B', letterSpacing: 1 }}>{name}</div>
      <div style={{ fontFamily: head, fontSize: 30, fontWeight: 700, color: '#33302A', letterSpacing: -0.5, lineHeight: 1.1 }}>Wire it once, learn it forever.</div>
      <div style={{ fontFamily: body, fontSize: 14.5, color: '#6B655B', lineHeight: 1.55 }}>
        Describe the circuit you want. OhmBase places real parts, wires them the way an engineer would, and explains every connection.
      </div>
      <div style={{ fontFamily: mono, fontSize: 13, color: '#3E3424', background: '#F5F0E4', borderRadius: 8, padding: '8px 12px', marginTop: 'auto' }}>
        D13 → R1 220Ω → LED1 → GND
      </div>
      <div style={{ fontFamily: body, fontSize: 11.5, color: '#A39A8B' }}>{note}</div>
    </div>
  );
}

/* ---- accent palette card ---- */
function PaletteCard({ name, accent, soft, deep, note }) {
  const row = (label, c, big) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: big ? 64 : 34, height: 34, borderRadius: 9, background: c, border: '1px solid rgba(0,0,0,0.08)' }}></div>
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#3B3630', fontFamily: "'Hanken Grotesk', sans-serif" }}>{label}</div>
        <div style={{ fontSize: 10.5, color: '#A39A8B', fontFamily: "'IBM Plex Mono', monospace" }}>{c}</div>
      </div>
    </div>
  );
  return (
    <div style={{ width: '100%', height: '100%', background: '#FBF8F1', padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: 16, color: '#3B3630' }}>{name}</div>
      {row('Accent', accent, true)}
      {row('Soft fill', soft)}
      {row('Deep / hover', deep)}
      <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
        <div style={{ flex: 1, height: 36, borderRadius: 9, background: accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700, fontFamily: "'Hanken Grotesk', sans-serif" }}>Simulate ▸</div>
        <div style={{ flex: 1, height: 36, borderRadius: 9, background: soft, color: '#3B3630', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700, fontFamily: "'Hanken Grotesk', sans-serif" }}>Secondary</div>
      </div>
      <div style={{ fontSize: 11, color: '#A39A8B', fontFamily: "'Hanken Grotesk', sans-serif", lineHeight: 1.4 }}>{note}</div>
    </div>
  );
}

function SectionBrand() {
  return (
    <React.Fragment>
      <DCSection id="brand" title="2 · OhmBase wordmark" subtitle="Four directions for a warm identity. The Ω tile (A) is used in the theme shells — swap freely.">
        <DCArtboard id="wm-tile" label="A · Ω tile + Sora" width={440} height={200}><BrandFrame><WordmarkTile></WordmarkTile></BrandFrame></DCArtboard>
        <DCArtboard id="wm-lig" label="B · Ω ligature, serif" width={440} height={200}><BrandFrame><WordmarkLigature></WordmarkLigature></BrandFrame></DCArtboard>
        <DCArtboard id="wm-wire" label="C · wire underline" width={440} height={200}><BrandFrame><WordmarkWire></WordmarkWire></BrandFrame></DCArtboard>
        <DCArtboard id="wm-bands" label="D · resistor bands, mono" width={440} height={200}><BrandFrame><WordmarkBands></WordmarkBands></BrandFrame></DCArtboard>
      </DCSection>
      <DCSection id="type" title="3 · Typography pairings" subtitle="Heading / body / mono. Mono is non-negotiable for pin names & values — it's the 'engineering truth' voice.">
        <DCArtboard id="type-a" label="A · Sora + Nunito Sans" width={420} height={320}>
          <TypeCard name="SORA / NUNITO SANS / PLEX MONO" head="'Sora', sans-serif" body="'Nunito Sans', sans-serif" mono="'IBM Plex Mono', monospace" note="Friendly geometric. Pairs with theme A."></TypeCard>
        </DCArtboard>
        <DCArtboard id="type-b" label="B · Newsreader + Hanken" width={420} height={320}>
          <TypeCard name="NEWSREADER / HANKEN GROTESK / PLEX MONO" head="'Newsreader', serif" body="'Hanken Grotesk', sans-serif" mono="'IBM Plex Mono', monospace" note="Notebook warmth; serif only for headings. Theme B."></TypeCard>
        </DCArtboard>
        <DCArtboard id="type-c" label="C · Archivo + Hanken" width={420} height={320}>
          <TypeCard name="ARCHIVO / HANKEN GROTESK / PLEX MONO" head="'Archivo', sans-serif" body="'Hanken Grotesk', sans-serif" mono="'IBM Plex Mono', monospace" note="Sturdy, workshop-y. Theme C."></TypeCard>
        </DCArtboard>
        <DCArtboard id="type-d" label="D · Schibsted + Hanken" width={420} height={320}>
          <TypeCard name="SCHIBSTED GROTESK / HANKEN / PLEX MONO" head="'Schibsted Grotesk', sans-serif" body="'Hanken Grotesk', sans-serif" mono="'IBM Plex Mono', monospace" note="Calm, professional. Theme D."></TypeCard>
        </DCArtboard>
      </DCSection>
      <DCSection id="color" title="4 · Accent territory" subtitle="All sit on warm cream paper with near-black warm ink. Wire colors (red/black/amber/blue) stay fixed — the accent must not fight them.">
        <DCArtboard id="pal-terra" label="Terracotta" width={340} height={330}>
          <PaletteCard name="Terracotta" accent="#C25E3E" soft="#F6E3DA" deep="#9E4A2F" note="Warmest; reads 'maker'. Slight clash risk with red power wires."></PaletteCard>
        </DCArtboard>
        <DCArtboard id="pal-honey" label="Honey amber" width={340} height={330}>
          <PaletteCard name="Honey amber" accent="#C98A2B" soft="#F4E6CC" deep="#A06B1B" note="Glows like a filament. Clashes with amber signal wires — would re-color them."></PaletteCard>
        </DCArtboard>
        <DCArtboard id="pal-sage" label="Sage" width={340} height={330}>
          <PaletteCard name="Sage" accent="#5E7D54" soft="#E6ECE1" deep="#48613F" note="Calm, never fights wire colors. 'Go/run' connotation suits Simulate."></PaletteCard>
        </DCArtboard>
        <DCArtboard id="pal-teal" label="Warm teal" width={340} height={330}>
          <PaletteCard name="Warm teal" accent="#1D6A6A" soft="#DCEAE6" deep="#14514F" note="Echoes the Uno board color — cohesive, slightly cooler."></PaletteCard>
        </DCArtboard>
        <DCArtboard id="pal-copper" label="Copper" width={340} height={330}>
          <PaletteCard name="Copper" accent="#A8652F" soft="#F0E1CF" deep="#844C1F" note="Literal circuitry nod (copper traces). Between terracotta & honey."></PaletteCard>
        </DCArtboard>
      </DCSection>
    </React.Fragment>
  );
}

Object.assign(window, { SectionBrand });
