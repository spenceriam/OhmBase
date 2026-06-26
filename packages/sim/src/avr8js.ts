// AVR8js engine (the full-fidelity path, BUILD_SPEC §12 / open decision §15.5).
//
// AVR8js executes real ATmega328P firmware in the browser. To use it, the generated .ino must be
// compiled to a .hex first — which requires an avr-gcc toolchain. That compile step is an external
// dependency (a small server compile service, or a hosted compatible compile API); it is NOT
// available in this environment, so this engine is scaffolded behind the same SimEngine interface
// as the lightweight model and is wired in once a compile service is provisioned.
//
// Integration shape (when the compiler + `avr8js` package are available):
//   1. compile(code) -> hexString            (server compile service)
//   2. new CPU(parseHex(hex)) + AVRTimer + AVRIOPort, map ports to board pins
//   3. step the CPU each frame; read PORTB/PORTD to drive LED/pin state into SimState
//   4. ESP32 / ATmega4809 fall back to the lightweight engine (no in-browser core).
//
// Until then, the app uses `lightweightEngine`, which satisfies the §14 simulate acceptance
// (LED lights on button press; pin badges flip; serial/probe appear).
export const AVR8JS_AVAILABLE = false;
