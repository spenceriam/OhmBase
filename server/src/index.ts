// @ohmbase/server — model-agnostic, OpenAI-compatible AI orchestration.
//
// INVARIANT (BUILD_SPEC §3): this package may import @ohmbase/netlist, @ohmbase/library, and
// @ohmbase/erc — but it must NEVER import @ohmbase/router or the app's canvas. The model fills a
// netlist; deterministic code validates and routes. Keep that boundary here.
//
// The real generate()/verify() pipeline (UNDERSTAND → NETLIST → ERC → VISION VERIFY) lands in M4.
export const SERVER_VERSION = '0.0.0';
