#!/usr/bin/env node
// Checks the jstack plugin tree. No dependencies. Run from anywhere: node scripts/check.mjs
// Exit code 0 means zero failures.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const rel = (p) => relative(root, p);

// Files that keep upstream wording on purpose: recorded tool output, the license,
// attribution documents, and the rule files that name what must not come back.
const SKIP_DIRS = [".git", "node_modules"];
const FIXTURE_DIRS = ["skills/statechart/scripts/test/corpus", "skills/statechart/scripts/test/lean-corpus"];
const ATTRIBUTION_FILES = ["LICENSE", "UPSTREAM.md", "docs/not-ported.md", "CLAUDE.md", "scripts/check.mjs"];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const files = walk(root);
const inFixture = (p) => FIXTURE_DIRS.some((d) => rel(p).startsWith(d + "/"));
const isText = (p) => /\.(md|ts|mjs|js|sh|json|lock|yml|yaml|tsv|txt|java|lean|tla|cfg|mmd)$/.test(p) || basename(p) === "LICENSE";

// 1. Frontmatter: every SKILL.md and agent file parses and its name matches its folder or file.
function frontmatter(path) {
  const text = readFileSync(path, "utf8");
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) return null;
  const fields = {};
  let key = null;
  for (const line of m[1].split("\n")) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (kv) {
      key = kv[1];
      let v = kv[2].trim();
      if (/^".*"$/.test(v)) { try { v = JSON.parse(v); } catch { return null; } }
      else if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
      else if (v.startsWith('"') || v.startsWith("'")) return null;
      fields[key] = v;
    } else if (/^\s+\S/.test(line) && key) {
      fields[key] = `${fields[key] === ">-" || fields[key] === ">" || fields[key] === "|" ? "" : fields[key] + " "}${line.trim()}`;
    } else if (line.trim() !== "") return null;
  }
  return fields;
}
const skillDirs = readdirSync(join(root, "skills")).filter((d) => statSync(join(root, "skills", d)).isDirectory());
for (const d of skillDirs) {
  const p = join(root, "skills", d, "SKILL.md");
  if (!existsSync(p)) { fail(`skills/${d}`, "no SKILL.md"); continue; }
  const fm = frontmatter(p);
  if (!fm) { fail(rel(p), "frontmatter does not parse"); continue; }
  if (fm.name !== d) fail(rel(p), `name "${fm.name}" is not the folder name "${d}"`);
  if (!fm.description) fail(rel(p), "no description");
}
for (const f of readdirSync(join(root, "agents")).filter((f) => f.endsWith(".md"))) {
  const p = join(root, "agents", f);
  const fm = frontmatter(p);
  if (!fm) { fail(rel(p), "frontmatter does not parse"); continue; }
  if (fm.name !== f.replace(/\.md$/, "")) fail(rel(p), `name "${fm.name}" is not the file name`);
  if (!fm.description) fail(rel(p), "no description");
  if (fm.model && !["opus", "sonnet", "haiku", "fable", "inherit"].includes(fm.model)) fail(rel(p), `model "${fm.model}" is not a Claude Code value`);
}

// 2. Manifests: valid JSON with the keys the Claude Code docs require.
function json(path) {
  try { return JSON.parse(readFileSync(join(root, path), "utf8")); }
  catch (e) { fail(path, `not valid JSON (${e.message})`); return null; }
}
const plugin = json(".claude-plugin/plugin.json");
const market = json(".claude-plugin/marketplace.json");
if (plugin) {
  if (typeof plugin.name !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(plugin.name)) fail("plugin.json", "name missing or not kebab-case");
  for (const k of ["version", "description"]) if (typeof plugin[k] !== "string") fail("plugin.json", `no ${k}`);
  if (typeof plugin.author?.name !== "string") fail("plugin.json", "author.name missing");
}
if (market) {
  if (typeof market.name !== "string") fail("marketplace.json", "no name");
  if (typeof market.owner?.name !== "string") fail("marketplace.json", "owner.name missing");
  if (!Array.isArray(market.plugins) || market.plugins.length === 0) fail("marketplace.json", "no plugins");
  for (const [i, e] of (market.plugins ?? []).entries()) {
    if (typeof e.name !== "string" || typeof e.source !== "string") fail("marketplace.json", `plugins[${i}] needs name and source`);
    else if (!(e.source === "." || e.source.startsWith("./"))) fail("marketplace.json", `plugins[${i}].source must start with ./`);
    else if (!existsSync(join(root, e.source))) fail("marketplace.json", `plugins[${i}].source does not exist`);
  }
  if (plugin && !(market.plugins ?? []).some((e) => e.name === plugin.name)) fail("marketplace.json", "does not list the plugin");
}

// 3. Relative links in Markdown resolve.
for (const p of files.filter((f) => f.endsWith(".md") && !inFixture(f))) {
  const text = readFileSync(p, "utf8").replace(/```[\s\S]*?```/g, "");
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const path = decodeURIComponent(target.split("#")[0]);
    if (!existsSync(resolve(dirname(p), path))) fail(rel(p), `broken link ${target}`);
  }
}

// 4. No Cursor traces left. Docs may name the original on lines that say so (원본) or link it.
const TRACES = [
  /\.cursor\b/, /cursor\.sh/, /cursor\.com/, /\bCursor\b/, /\bcursor-/, /@cursor/, /bugbot/i, /\.mdc\b/, /gemini/i,
  /\bpstack\b/, /poteto/i, /generalPurpose/, /\bAskQuestion\b/, /\breadonly:/, /cloud_base_branch/,
  /environment: "(cloud|local)"/, /run_in_background/, /is_background/, /agent-transcripts/, /claude-(opus|fable|sonnet)-\d/,
  /`Task`/, /\bTask (tool|subagent|call|spawn)/, /Custom Mode/, /\btodolist\b/,
];
const isDoc = (p) => p.endsWith(".md") && (rel(p) === "README.md" || rel(p).startsWith("docs/"));
for (const p of files.filter((f) => isText(f) && !inFixture(f) && !ATTRIBUTION_FILES.includes(rel(f)))) {
  readFileSync(p, "utf8").split("\n").forEach((line, i) => {
    if (isDoc(p) && (line.includes("원본") || line.includes("github.com/cursor/plugins"))) return;
    if (line.includes("Lauren Tan")) return; // attribution, as in the manifests' descriptions
    for (const re of TRACES) if (re.test(line)) fail(`${rel(p)}:${i + 1}`, `Cursor trace ${re}: ${line.trim().slice(0, 120)}`);
  });
}
for (const p of files.filter((f) => !inFixture(f))) {
  if (/poteto|pstack|bugbot|cursor/i.test(rel(p))) fail(rel(p), "file name keeps a Cursor-era name");
}

// 5. Every upstream skill is here (under its jstack name) or listed in docs/not-ported.md.
const UPSTREAM_SKILLS = `architect arena automate-me benchmark-checklist blast-radius bro correct
create-formal-verification-skill create-verification-skill figure-it-out how in-your-own-words interrogate
ketchup ketchup-video maintain-formal-verification-skill maintain-verification-skill make-bot-ui no-comments
no-prose poteto-help poteto-mode principle-attack-the-premise principle-boundary-discipline
principle-build-the-lever principle-encode-lessons-in-structure principle-exhaust-the-design-space
principle-experience-first principle-explain-the-number principle-fix-root-causes principle-foundational-thinking
principle-guard-the-context-window principle-laziness-protocol principle-make-operations-idempotent
principle-migrate-callers-then-delete-legacy-apis principle-minimize-reader-load principle-model-the-domain
principle-never-block-on-the-human principle-outcome-oriented-execution principle-prove-it-works
principle-redesign-from-first-principles principle-separate-before-serializing-shared-state
principle-sequence-verifiable-units principle-subtract-before-you-add principle-test-behavior-not-implementation
principle-type-system-discipline recall reflect reframe setup-pstack sharpen show-me-your-work statechart swarm
tdd teach technical-writing typescript-best-practices unslop why`.split(/\s+/);
const RENAMED = { "poteto-mode": "jstack-mode", "poteto-help": "jstack-help", "setup-pstack": "setup-jstack" };
const notPorted = readFileSync(join(root, "docs/not-ported.md"), "utf8");
if (UPSTREAM_SKILLS.length !== 60) fail("scripts/check.mjs", `upstream list has ${UPSTREAM_SKILLS.length} skills, expected 60`);
for (const s of UPSTREAM_SKILLS) {
  const here = RENAMED[s] ?? s;
  if (!skillDirs.includes(here) && !notPorted.includes(`\`${s}\``)) fail("skills", `upstream skill ${s} is neither ported nor listed in docs/not-ported.md`);
}

if (failures.length) {
  for (const f of failures) console.log(`FAIL ${f}`);
  console.log(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`ok: ${skillDirs.length} skills, ${readdirSync(join(root, "agents")).length} agents, 0 failures`);
