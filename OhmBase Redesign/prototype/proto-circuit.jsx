// proto-circuit.jsx — the interactive circuit canvas (SVG) + schematic view
// Depends on proto-theme.jsx

/* phase: 'picking' (ghost) | 'built'
   sim: bool · pressed: bool · route: 'A'|'B'|'C'
   selected: part id | null · highlightNet: net id | null
   rValue: '220 Ω' etc · ledColor: 'Red'…
   onPartClick(id, cx, cy) — cx/cy in container px
   showAirwires, pinLabels: bool
   ghost (preview override): {route, rValue, ledColor, exists} or null */
function CircuitView(props) {
  const {
    t, phase, sim, pressed, route, selected, highlightNet, rValue, ledColor,
    onPartClick, onNetClick, onButtonTap, showAirwires, pinLabels, width, ghostState, buzzer = 'none',
    placing = null, hideWires = false,
  } = props;
  const eff = ghostState || { route, rValue, ledColor, buzzer };
  const effBuzzer = ghostState ? (ghostState.buzzer || 'none') : buzzer;
  const paths = ROUTES[eff.route] || ROUTES.A;
  const isGhost = phase === 'picking';
  const lit = sim && pressed;
  const dim = ghostState ? 0.55 : 1;
  // staged placement: show parts in order up to `placing` count; wires hidden while placing
  const PART_ORDER = ['uno', 'r1', 'led1', 'sw1'];
  const shown = (id) => placing == null ? true : PART_ORDER.indexOf(id) < placing;
  const wiresOff = hideWires || placing != null;

  const handlePart = (id) => (e) => {
    e.stopPropagation();
    if (onPartClick) {
      const rect = e.currentTarget.ownerSVGElement.getBoundingClientRect();
      const host = e.currentTarget.ownerSVGElement.parentElement.getBoundingClientRect();
      onPartClick(id, e.clientX - host.left, e.clientY - host.top);
    }
  };

  const AIRWIRE_PTS = [
    ['145,156', '385,170', 'sig'], ['475,170', '553,176', 'sig'],
    ['567,176', '148,348', 'gnd'], ['135,350', '396,328', 'gnd'], ['464,328', '262,158', 'sig2'],
  ];

  return (
    <svg viewBox="0 0 760 520" width={width} style={{ display: 'block', opacity: dim }}>
      {/* parts */}
      <g onClick={handlePart('uno')} style={{ cursor: 'pointer', opacity: shown('uno') ? 1 : 0, transition: 'opacity 0.35s' }}>
        <PUno x={40} y={150} sim={sim}></PUno>
        {selected === 'uno' && <rect x="30" y="140" width="320" height="230" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="7 5"></rect>}
      </g>
      <g onClick={handlePart('r1')} style={{ cursor: 'pointer', opacity: shown('r1') ? 1 : 0, transition: 'opacity 0.35s' }}>
        <PResistor x={430} y={170} bands={RESISTOR_BANDS[eff.rValue] || RESISTOR_BANDS['220 Ω']}></PResistor>
        {selected === 'r1' && <rect x="376" y="146" width="108" height="48" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="7 5"></rect>}
      </g>
      <g onClick={handlePart('led1')} style={{ cursor: 'pointer', opacity: shown('led1') ? 1 : 0, transition: 'opacity 0.35s' }}>
        <PLed x={560} y={140} lit={lit} color={LED_COLORS[eff.ledColor] || LED_COLORS.Red}></PLed>
        {selected === 'led1' && <rect x="538" y="105" width="44" height="86" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="7 5"></rect>}
      </g>
      <g onClick={sim ? (e) => { e.stopPropagation(); onButtonTap && onButtonTap(); } : handlePart('sw1')} style={{ opacity: shown('sw1') ? 1 : 0, transition: 'opacity 0.35s' }}>
        <PButton x={430} y={300} pressed={sim && pressed}></PButton>
        {selected === 'sw1' && <rect x="394" y="264" width="72" height="72" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="7 5"></rect>}
        {sim && (
          <g fontFamily="'IBM Plex Mono', monospace" fontSize="10.5">
            <rect x="396" y="346" width="68" height="18" fill="#2F2C26" opacity="0.85"></rect>
            <text x="430" y="359" textAnchor="middle" fill="#F4EFE3">{pressed ? 'release' : 'tap me'}</text>
          </g>
        )}
      </g>

      {/* wires */}
      {!wiresOff && NETS.map((n) => {
        const hl = highlightNet === n.id;
        const others = highlightNet && !hl;
        return (
          <g key={n.id} onClick={(e) => { e.stopPropagation(); onNetClick && onNetClick(n.id); }} style={{ cursor: 'pointer' }}>
            <path d={paths[n.id]} fill="none" stroke="transparent" strokeWidth="14"></path>
            {hl && <path d={paths[n.id]} fill="none" stroke="#8BE06B" strokeWidth="12" opacity="0.4" strokeLinecap="round" strokeLinejoin="round"></path>}
            <path d={paths[n.id]} fill="none" stroke={NET_COLORS[n.ck]} strokeWidth={isGhost ? 3.5 : hl ? 6 : 5}
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={isGhost ? '7 7' : 'none'}
              opacity={isGhost ? 0.55 : others ? 0.25 : 1}></path>
            {!isGhost && !others && <path d={paths[n.id]} fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.32" strokeLinecap="round" strokeLinejoin="round"></path>}
          </g>
        );
      })}

      {/* unconnected-pin flags in manual mode */}
      {hideWires && !sim && (
        <g>
          {[[145, 156], [262, 158], [385, 170], [475, 170], [567, 176], [135, 350], [396, 328], [464, 328]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="7" fill="none" stroke="#C0392B" strokeWidth="2" className="ob-pulse"></circle>
          ))}
        </g>
      )}

      {/* optional airwires overlay */}
      {showAirwires && AIRWIRE_PTS.map(([a, b, ck], i) => {
        const [x1, y1] = a.split(','); const [x2, y2] = b.split(',');
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={NET_COLORS[ck]} strokeWidth="1.6" strokeDasharray="3 5" opacity="0.55"></line>;
      })}

      {/* buzzer (edit scenario) */}
      {effBuzzer !== 'none' && (
        <g>
          {[['sig', BUZZ_ROUTE.sig], ['gnd', BUZZ_ROUTE.gnd]].map(([k, d]) => {
            const hl = highlightNet === 'buzz';
            const others = highlightNet && !hl;
            const color = k === 'gnd' ? NET_COLORS.gnd : BUZZ_COLOR;
            return (
              <g key={k} onClick={(e) => { e.stopPropagation(); onNetClick && onNetClick('buzz'); }} style={{ cursor: 'pointer' }}>
                <path d={d} fill="none" stroke="transparent" strokeWidth="14"></path>
                {hl && <path d={d} fill="none" stroke="#8BE06B" strokeWidth="12" opacity="0.4" strokeLinecap="round" strokeLinejoin="round"></path>}
                <path d={d} fill="none" stroke={color} strokeWidth={effBuzzer === 'ghost' ? 3.5 : 5} strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={effBuzzer === 'ghost' ? '7 7' : 'none'} opacity={effBuzzer === 'ghost' ? 0.55 : others ? 0.25 : 1}></path>
              </g>
            );
          })}
          <g onClick={handlePart('bz1')} style={{ cursor: 'pointer' }}>
            <PBuzzer x={660} y={300} ghost={effBuzzer === 'ghost'} beeping={sim && pressed && effBuzzer === 'built'}></PBuzzer>
            {selected === 'bz1' && <rect x="628" y="268" width="64" height="80" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="7 5"></rect>}
          </g>
          {sim && pressed && effBuzzer === 'built' && (
            <g fontFamily="'IBM Plex Mono', monospace" fontSize="10.5">
              <rect x="628" y="352" width="64" height="18" fill="#B0762B"></rect>
              <text x="660" y="365" textAnchor="middle" fill="#fff">880 Hz</text>
            </g>
          )}
        </g>
      )}

      {/* pin labels */}
      {pinLabels && (
        <g fontFamily="'IBM Plex Mono', monospace" fontSize="10.5" fill="#6B6557">
          <text x="145" y="148" textAnchor="middle">D13</text>
          <text x="262" y="148" textAnchor="middle">D2</text>
          {effBuzzer !== 'none' && <text x="180" y="178" textAnchor="middle">D8</text>}
          <text x="160" y="362" textAnchor="start">GND</text>
          <text x="120" y="362" textAnchor="end">GND</text>
        </g>
      )}

      {/* sim pin badges */}
      {sim && (
        <g fontFamily="'IBM Plex Mono', monospace" fontSize="11" fontWeight="600">
          <rect x="108" y="116" width="74" height="20" fill={lit ? '#3E8E5A' : '#8A8174'}></rect>
          <text x="145" y="130" textAnchor="middle" fill="#fff">D13 {lit ? 'HIGH' : 'LOW'}</text>
          <rect x="225" y="116" width="74" height="20" fill={pressed ? '#8A8174' : '#3E8E5A'}></rect>
          <text x="262" y="130" textAnchor="middle" fill="#fff">D2 {pressed ? 'LOW' : 'HIGH'}</text>
        </g>
      )}
    </svg>
  );
}

/* ---------- schematic view (same netlist, symbols) ---------- */
function SchematicView({ t, width, rValue, ledColor, buzzer = false }) {
  const ink = '#2B2A24';
  return (
    <svg viewBox="0 0 560 380" width={width} style={{ display: 'block' }}>
      <g fontFamily="'IBM Plex Mono', monospace" fontSize="11" fill={ink}>
        <rect x="40" y="50" width="150" height="240" fill="none" stroke={ink} strokeWidth="2"></rect>
        <text x="115" y="80" textAnchor="middle" fontWeight="700" fontSize="14">UNO</text>
        {[['D13', 100], ['D2', 160], ['GND', 250]].map(([l, y]) => (
          <g key={l}>
            <line x1="190" y1={y} x2="212" y2={y} stroke={ink} strokeWidth="2"></line>
            <text x="182" y={y + 4} textAnchor="end">{l}</text>
            <circle cx="212" cy={y} r="3" fill={ink}></circle>
          </g>
        ))}
        {buzzer && (
          <g>
            <line x1="190" y1="205" x2="212" y2="205" stroke={ink} strokeWidth="2"></line>
            <text x="182" y="209" textAnchor="end">D8</text>
            <circle cx="212" cy="205" r="3" fill={ink}></circle>
            <line x1="212" y1="205" x2="484" y2="205" stroke={ink} strokeWidth="1.8"></line>
            <circle cx="500" cy="205" r="16" fill="none" stroke={ink} strokeWidth="2"></circle>
            <text x="500" y="209" textAnchor="middle" fontSize="10">BZ</text>
            <text x="500" y="238" textAnchor="middle">BZ1</text>
            <line x1="516" y1="205" x2="556" y2="205" stroke={ink} strokeWidth="1.8"></line>
            <line x1="556" y1="205" x2="556" y2="248" stroke={ink} strokeWidth="1.8"></line>
            <g stroke={ink} strokeWidth="2"><line x1="544" y1="248" x2="568" y2="248"></line><line x1="549" y1="254" x2="563" y2="254"></line><line x1="553.5" y1="260" x2="558.5" y2="260"></line></g>
          </g>
        )}
        {/* D13 → R1 → LED1 → GND */}
        <line x1="212" y1="100" x2="266" y2="100" stroke={ink} strokeWidth="1.8"></line>
        <g stroke={ink} strokeWidth="2" fill="none"><path d="M266 100 H282 L288 91 L300 109 L312 91 L324 109 L330 100 H346"></path></g>
        <text x="306" y="78" textAnchor="middle">R1 {rValue}</text>
        <line x1="346" y1="100" x2="392" y2="100" stroke={ink} strokeWidth="1.8"></line>
        <g stroke={ink} strokeWidth="2" fill="none">
          <path d="M392 89 V111 L412 100 Z" fill={ink}></path>
          <line x1="412" y1="89" x2="412" y2="111"></line>
          <path d="M404 -14 L411 -21 M411 -21 L406.5 -20 M411 -21 L410 -16.5" transform="translate(0,100)" strokeWidth="1.6"></path>
          <path d="M411 -8 L418 -15 M418 -15 L413.5 -14 M418 -15 L417 -10.5" transform="translate(0,100)" strokeWidth="1.6"></path>
        </g>
        <text x="402" y="138" textAnchor="middle">LED1 ({ledColor.toLowerCase()})</text>
        <line x1="412" y1="100" x2="478" y2="100" stroke={ink} strokeWidth="1.8"></line>
        <line x1="478" y1="100" x2="478" y2="180" stroke={ink} strokeWidth="1.8"></line>
        <g stroke={ink} strokeWidth="2"><line x1="466" y1="180" x2="490" y2="180"></line><line x1="471" y1="186" x2="485" y2="186"></line><line x1="475.5" y1="192" x2="480.5" y2="192"></line></g>
        {/* D2 → SW1 → GND */}
        <line x1="212" y1="160" x2="340" y2="160" stroke={ink} strokeWidth="1.8"></line>
        <circle cx="346" cy="160" r="2.5" fill={ink}></circle>
        <circle cx="394" cy="160" r="2.5" fill={ink}></circle>
        <line x1="348" y1="152" x2="392" y2="146" stroke={ink} strokeWidth="2"></line>
        <text x="370" y="186" textAnchor="middle">SW1</text>
        <line x1="394" y1="160" x2="440" y2="160" stroke={ink} strokeWidth="1.8"></line>
        <line x1="440" y1="160" x2="440" y2="230" stroke={ink} strokeWidth="1.8"></line>
        <g stroke={ink} strokeWidth="2"><line x1="428" y1="230" x2="452" y2="230"></line><line x1="433" y1="236" x2="447" y2="236"></line><line x1="437.5" y1="242" x2="442.5" y2="242"></line></g>
        {/* GND from board */}
        <line x1="212" y1="250" x2="240" y2="250" stroke={ink} strokeWidth="1.8"></line>
        <line x1="240" y1="250" x2="240" y2="290" stroke={ink} strokeWidth="1.8"></line>
        <g stroke={ink} strokeWidth="2"><line x1="228" y1="290" x2="252" y2="290"></line><line x1="233" y1="296" x2="247" y2="296"></line><line x1="237.5" y1="302" x2="242.5" y2="302"></line></g>
        <text x="50" y="330" fontSize="10" fill="#8A8174">Generated from the same netlist — edits stay in sync.</text>
        <text x="50" y="346" fontSize="10" fill="#8A8174">SW1 uses D2 INPUT_PULLUP — no external resistor needed.</text>
      </g>
    </svg>
  );
}

/* ---------- mini thumbnail for iteration strip / history / landing ---------- */
function CircuitThumb({ route = 'A', width = 120, ghost = false }) {
  const paths = ROUTES[route];
  return (
    <svg viewBox="0 0 760 520" width={width} style={{ display: 'block' }}>
      <PUno x={40} y={150}></PUno>
      <PResistor x={430} y={170}></PResistor>
      <PLed x={560} y={140}></PLed>
      <PButton x={430} y={300}></PButton>
      {NETS.map((n) => (
        <path key={n.id} d={paths[n.id]} fill="none" stroke={NET_COLORS[n.ck]} strokeWidth="7"
          strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ghost ? '10 10' : 'none'} opacity={ghost ? 0.55 : 1}></path>
      ))}
    </svg>
  );
}

Object.assign(window, { CircuitView, SchematicView, CircuitThumb });
