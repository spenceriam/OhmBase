/**
 * OhmBase Gauntlet — validates the full generation pipeline against reference
 * circuits modelled on Tinkercad Circuits / Arduino / Flux.ai designs.
 *
 * Usage:
 *   tsx gauntlet/run.ts --provider fixtures
 *   tsx gauntlet/run.ts --provider nexus [--model auto]
 *   tsx gauntlet/run.ts --provider ollama [--model deepseek-v4.1-flash-1214]
 *   tsx gauntlet/run.ts --provider gemini
 *   tsx gauntlet/run.ts --only blink-led
 *
 * For live providers set the matching API key env var (NEXUS_API_KEY,
 * OLLAMA_API_KEY, GEMINI_API_KEY). Keys are never stored in the repo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { GAUNTLET_CASES, type GauntletCase } from './corpus';
import { compareNetlists, type CircuitLike } from './compare';
import { generateValidatedSchematic } from '@/lib/ai/pipeline';
import { callJsonLlm, type LlmProvider } from '@/lib/ai/llm';
import { layoutSchematic } from '@/lib/layout';
import { checkRoutingInvariants } from '@/lib/routing/checks';
import { checkLayoutInvariants } from '@/lib/layout/checks';
import { simulateCircuit, type ButtonState, type PinState } from '@/lib/simulation/circuit';
import type { NormalizedSchematic } from '@/lib/pins/validate';

export interface CaseReport {
  id: string;
  title: string;
  source: string;
  provider: string;
  model: string;
  attempts: number;
  firstAttemptNetlistMatch: boolean;
  firstAttemptErrors: string[];
  finalNetlistMatch: boolean;
  missingNets: string[];
  extraNets: string[];
  validationErrors: string[];
  warnings: string[];
  requiredPinsOk: boolean;
  missingRequiredPins: string[];
  layoutFailures: string[];
  routingFailures: string[];
  routingWarnings: string[];
  crossings: number;
  hops: number;
  simulationOk: boolean;
  litLeds: number;
  simulationWarnings: string[];
  pass: boolean;
}

export interface GauntletOptions {
  provider: 'fixtures' | LlmProvider;
  model?: string;
  only?: string[];
  maxAttempts?: number;
  quiet?: boolean;
}

function toCircuitLike(schematic: NormalizedSchematic | null): CircuitLike {
  if (!schematic) return { components: [], connections: [] };
  return {
    components: schematic.components.map((c) => ({ id: c.id, type: c.type })),
    connections: schematic.connections.map((c) => ({
      from: { componentId: c.from.componentId, pin: c.from.pin },
      to: { componentId: c.to.componentId, pin: c.to.pin },
    })),
  };
}

export async function runGauntlet(options: GauntletOptions): Promise<CaseReport[]> {
  const cases = GAUNTLET_CASES.filter((c) => !options.only || options.only.includes(c.id));
  const reports: CaseReport[] = [];
  const providerLabel = options.provider;

  for (const testCase of cases) {
    const modelLabel =
      options.provider === 'fixtures'
        ? 'fixture'
        : options.model ??
          (options.provider === 'nexus'
            ? process.env.NEXUS_MODEL ?? 'auto'
            : options.provider === 'ollama'
              ? process.env.OLLAMA_MODEL ?? 'deepseek-v4.1-flash-1214'
              : process.env.GEMINI_MODEL ?? 'gemini-2.5-flash');

    let attemptIndex = 0;
    const callModel = async (prompt: string): Promise<string> => {
      if (options.provider === 'fixtures') {
        const responses = testCase.fixtureResponses;
        const response = responses[Math.min(attemptIndex, responses.length - 1)];
        attemptIndex++;
        return response;
      }
      const result = await callJsonLlm({
        provider: options.provider,
        model: modelLabel,
        prompt,
        system:
          'You are an expert electronics engineer. Respond with a single valid JSON object and nothing else.',
        temperature: 0,
      });
      return result.text;
    };

    const pipeline = await generateValidatedSchematic(
      { description: testCase.prompt },
      { callModel, maxAttempts: options.maxAttempts ?? 3 }
    );

    const expected = testCase.expected;
    const firstCompare = compareNetlists(expected, toCircuitLike(pipeline.firstAttemptSchematic));
    const finalCompare = compareNetlists(expected, toCircuitLike(pipeline.schematic));

    // required exact pins
    const usedPins = new Set<string>();
    for (const c of pipeline.schematic.connections) {
      usedPins.add(`${c.from.componentId}:${c.from.pin}`);
      usedPins.add(`${c.to.componentId}:${c.to.pin}`);
    }
    const missingRequiredPins = (testCase.requiredPins ?? []).filter((p) => !usedPins.has(p));

    const { components, connections } = layoutSchematic(pipeline.schematic);
    const layoutFailures = checkLayoutInvariants(components, connections);
    const routing = checkRoutingInvariants(components, connections);

    const simResult = simulateCircuit({
      schematic: pipeline.schematic,
      pinStates: (testCase.simulation?.pinStates ?? {}) as Record<string, PinState>,
      buttonStates: (testCase.simulation?.buttonStates ?? {}) as Record<string, ButtonState>,
    });
    const litLeds = simResult.leds.filter((l) => l.on).length;
    const simulationOk =
      testCase.simulation?.litLeds === undefined
        ? true
        : litLeds === testCase.simulation.litLeds;

    const pass =
      finalCompare.match &&
      pipeline.errors.length === 0 &&
      missingRequiredPins.length === 0 &&
      layoutFailures.length === 0 &&
      routing.failures.length === 0 &&
      simulationOk;

    const report: CaseReport = {
      id: testCase.id,
      title: testCase.title,
      source: testCase.source,
      provider: providerLabel,
      model: modelLabel,
      attempts: pipeline.attempts,
      firstAttemptNetlistMatch: firstCompare.match,
      firstAttemptErrors: pipeline.firstAttemptErrors,
      finalNetlistMatch: finalCompare.match,
      missingNets: finalCompare.missingNets,
      extraNets: finalCompare.extraNets,
      validationErrors: pipeline.errors,
      warnings: pipeline.warnings,
      requiredPinsOk: missingRequiredPins.length === 0,
      missingRequiredPins,
      layoutFailures,
      routingFailures: routing.failures,
      routingWarnings: routing.routeWarnings,
      crossings: routing.crossings,
      hops: routing.hops,
      simulationOk,
      litLeds,
      simulationWarnings: simResult.warnings,
      pass,
    };
    reports.push(report);

    if (!options.quiet) {
      const status = pass ? 'PASS' : 'FAIL';
      console.log(
        `[${status}] ${testCase.id} — netlist ${finalCompare.match ? 'OK' : 'MISMATCH'}, ` +
          `attempts ${pipeline.attempts}, warnings ${pipeline.warnings.length}, ` +
          `layout ${layoutFailures.length === 0 ? 'OK' : `${layoutFailures.length} issue(s)`}, ` +
          `routing ${routing.failures.length === 0 ? 'OK' : `${routing.failures.length} issue(s)`} ` +
          `(crossings ${routing.crossings}, hops ${routing.hops}), ` +
          `sim ${simulationOk ? 'OK' : 'FAIL'} (${litLeds} LED lit)`
      );
      if (!pass) {
        if (!simulationOk) {
          console.log(
            `    simulation expected ${testCase.simulation?.litLeds} lit LED(s), got ${litLeds}`
          );
        }
        if (finalCompare.reason) console.log(`    reason: ${finalCompare.reason}`);
        for (const n of finalCompare.missingNets) console.log(`    missing net: ${n}`);
        for (const n of finalCompare.extraNets) console.log(`    extra net:   ${n}`);
        for (const e of pipeline.errors) console.log(`    validation error: ${e}`);
        for (const p of missingRequiredPins) console.log(`    missing required pin: ${p}`);
        for (const f of layoutFailures) console.log(`    layout failure: ${f}`);
        for (const f of routing.failures) console.log(`    routing failure: ${f}`);
        for (const w of pipeline.warnings) console.log(`    warning: ${w}`);
      }
    }
  }

  return reports;
}

function writeReports(reports: CaseReport[], provider: string) {
  const dir = path.resolve(process.cwd(), 'gauntlet', 'reports');
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const json = JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      provider,
      passed: reports.filter((r) => r.pass).length,
      total: reports.length,
      cases: reports,
    },
    null,
    2
  );
  fs.writeFileSync(path.join(dir, `${provider}-${stamp}.json`), json);
  fs.writeFileSync(path.join(process.cwd(), 'gauntlet', 'latest-report.json'), json);

  const md: string[] = [
    `# OhmBase Gauntlet Report`,
    '',
    `Provider: **${provider}** — ${reports.filter((r) => r.pass).length}/${reports.length} passed`,
    '',
    '| Case | Source | Attempts | 1st-try netlist | Final netlist | Routing | Simulation | Result |',
    '|---|---|---:|---|---|---|---|---|',
  ];
  for (const r of reports) {
    md.push(
      `| ${r.id} | ${r.source} | ${r.attempts} | ${r.firstAttemptNetlistMatch ? 'yes' : 'no'} | ` +
        `${r.finalNetlistMatch ? 'yes' : 'no'} | ${r.routingFailures.length === 0 ? `ok (${r.hops} hops)` : `${r.routingFailures.length} fail`} | ` +
        `${r.simulationOk ? `ok (${r.litLeds} LED)` : `fail (${r.litLeds} LED)`} | ` +
        `${r.pass ? 'PASS' : 'FAIL'} |`
    );
  }
  md.push('');
  for (const r of reports.filter((x) => !x.pass)) {
    md.push(`## ${r.id} failures`);
    for (const f of [
      ...r.validationErrors,
      ...r.missingNets.map((n) => `missing net: ${n}`),
      ...r.extraNets.map((n) => `extra net: ${n}`),
      ...r.missingRequiredPins.map((p) => `missing pin: ${p}`),
      ...r.layoutFailures,
      ...r.routingFailures,
    ]) {
      md.push(`- ${f}`);
    }
    md.push('');
  }
  fs.writeFileSync(path.join(process.cwd(), 'gauntlet', 'latest-report.md'), md.join('\n'));
}

async function main() {
  const args = process.argv.slice(2);
  let provider: GauntletOptions['provider'] = 'fixtures';
  let model: string | undefined;
  let only: string[] | undefined;
  let maxAttempts = 3;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--provider') provider = args[++i] as GauntletOptions['provider'];
    else if (a === '--model') model = args[++i];
    else if (a === '--only') only = args[++i].split(',');
    else if (a === '--max-attempts') maxAttempts = parseInt(args[++i], 10);
  }
  if (!['fixtures', 'nexus', 'ollama', 'gemini'].includes(provider)) {
    console.error(`Unknown provider "${provider}". Use fixtures | nexus | ollama | gemini.`);
    process.exit(2);
  }

  console.log(`OhmBase Gauntlet — provider=${provider}${model ? ` model=${model}` : ''}`);
  const reports = await runGauntlet({ provider, model, only, maxAttempts });
  writeReports(reports, provider);

  const passed = reports.filter((r) => r.pass).length;
  console.log(`\nResult: ${passed}/${reports.length} cases passed. Report: gauntlet/latest-report.md`);
  if (passed !== reports.length) process.exitCode = 1;
}

const isDirectRun =
  typeof process.argv[1] === 'string' && /gauntlet[\\/]run\.ts$/.test(process.argv[1]);
if (isDirectRun) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
