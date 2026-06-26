// @ohmbase/erc — deterministic Electrical Rule Check (the gate). BUILD_SPEC §3, §10.
export const ERC_VERSION = '0.3.0';

export * from './types';
export { runErc } from './run';
export { generateChecked } from './harness';
export type { ProposeFn, CheckedResult } from './harness';
export { buildContext, parseOhms, ledCurrentMa } from './context';
export type { ErcContext } from './context';
