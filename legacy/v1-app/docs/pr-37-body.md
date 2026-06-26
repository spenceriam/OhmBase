Resolves #36

### Summary
- Make rotation optional in AI output schema (default 0)
- Add server-side normalization in `getAiSchematic`
  - Canonicalize pins per component type: `arduino_uno` (D0–D13, A0–A5, 5V, 3.3V, GND, VIN), `led` (anode/cathode), `resistor` (pin1/pin2), `button` (1/2), `battery_9v` (positive/negative), `potentiometer` (VCC/WIPER/GND)
  - Case-insensitive mapping and common synonyms (e.g., ground variants → GND; d13 → D13; a0 → A0; 3.3v → 3.3V; vin → VIN)
  - Default wire color when missing: power=red (#DC3545), ground=black (#000000), analog=green (#28A745), digital=blue (#0066CC)

### Outcome
- AI-generated connections render reliably despite minor naming/casing variations
- No failures due to missing rotation

### Notes
- This PR does not integrate the advanced pin-assignment flow; that can come after rendering robustness

### Scope
- `src/ai/flows/generate-schematic-from-prompt.ts`: make rotation optional
- `src/app/actions.ts`: add normalization pass
