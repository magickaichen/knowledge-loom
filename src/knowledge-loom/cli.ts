import { governanceEvidence, requireGovernance, type Governance } from "./governance.js";
import { selectFocus } from "./focus.js";
import path from "node:path";
import { synchronizeVault } from "./sync.js";

import { accessVault, configureInbound } from "./access.js";
import { runLockedProcess, withVaultLock } from "./vault-lock.js";

import { auditVault } from "./audit.js";
import { validateContractData } from "./contract.js";
import { buildContract, initializeVault } from "./initializer.js";
import { expandHome } from "./pathing.js";
import { defaultRegistryPath, associateProject, registerVault, resolveId, resolveApplicableVault, resolveVault } from "./registry.js";
import { errorMessage } from "./errors.js";
import { isCurrentStatePolicy, isHistoryType, isWritePolicy } from "./types.js";
import type { CliIo, Finding } from "./types.js";

const HELP = `usage: knowledge-loom {govern,focus,sync,access,with-vault-lock,audit,probe,resolve,register,associate,init} ...

commands:
  govern      bind a local governance snapshot to this session and operation
  focus       resolve one subject and view without reading its contents
  sync        publish committed knowledge or prepare isolated reconciliation
  access      prepare a vault for retrieval with an authorized daily refresh
  with-vault-lock  run a cooperative writer under the shared mutation lock
  audit       run a read-only vault audit
  probe       resolve only an ancestor or project-associated vault
  resolve     resolve one vault deterministically
  register    preview or register a vault
  associate   preview or associate a project with a registered vault
  init        preview or initialize a vault contract
`;

const COMMAND_HELP = {
  govern: "usage: knowledge-loom govern root --operation access|sync --session NONCE [--registry PATH] [--resolution PATH | --enable-inbound --remote NAME --branch NAME [--apply]]\n",
  focus: "usage: knowledge-loom focus root [--subject SUBJECT] [--view NAME] [--registry PATH]\n",
  sync: "usage: knowledge-loom sync [selector] [--registry PATH] [--session NONCE --governed EVIDENCE] [--state-dir PATH] [--json] [--status] [--resolution PATH]\n",
  "with-vault-lock": "usage: knowledge-loom with-vault-lock [selector] [--registry PATH] -- executable [arguments ...]\n",
  access: "usage: knowledge-loom access [selector] [--registry PATH] [--session NONCE --governed EVIDENCE] [--state-dir PATH] [--json] [--status] [--enable-inbound --remote NAME --branch NAME [--apply]]\n",
  audit: "usage: knowledge-loom audit [selector] [--registry PATH] [--json]\n",
  probe: "usage: knowledge-loom probe [--registry PATH]\n",
  resolve: "usage: knowledge-loom resolve [selector | --id ID] [--registry PATH]\n",
  register: "usage: knowledge-loom register vault_id path [--registry PATH] [--apply]\n",
  associate: "usage: knowledge-loom associate vault_id project_path [--registry PATH] [--replace] [--apply]\n",
  init: "usage: knowledge-loom init path --vault-id ID --title TITLE --subject SUBJECT [--subject SUBJECT ...] [--write-policy POLICY] [--current-state-policy POLICY] [--history TYPE] [--adopt] [--apply]\n",
} as const;

type Command = keyof typeof COMMAND_HELP;

interface ParsedOptions extends Governance {
  operation?: string;
  id?: string;
  view?: string;
  help: boolean;
  command: Command | null;
  positional: string[];
  subject: string[];
  json?: boolean;
  adopt?: boolean;
  replace?: boolean;
  state_dir?: string;
  status?: boolean;
  executable?: string[];
  vault_id?: string;
  title?: string;
  write_policy?: string;
  current_state_policy?: string;
  history?: string;
}

function isCommand(value: string): value is Command {
  return Object.hasOwn(COMMAND_HELP, value);
}

function parseArguments(arguments_: string[]): ParsedOptions {
  if (arguments_[0] === "with-vault-lock" && arguments_.includes("--")) {
    const separator = arguments_.indexOf("--");
    return { ...parseArguments(arguments_.slice(0, separator)), executable: arguments_.slice(separator + 1) };
  }
  if (!arguments_.length) throw new Error(HELP.trim());
  const first = arguments_[0]!;
  if (arguments_.includes("-h") || first === "--help") {
    return {
      help: true,
      command: isCommand(first) ? first : null,
      positional: [],
      subject: [],
    };
  }
  if (!isCommand(first)) throw new Error(`unknown command: ${first}`);
  const command = first;
  if (arguments_.slice(1).includes("--help") || arguments_.slice(1).includes("-h")) {
    return { help: true, command, positional: [], subject: [] };
  }

  const options: ParsedOptions = { help: false, command, positional: [], subject: [] };
  const flags = new Set(command === "sync" ? ["--json", "--status"] : command === "access"
    ? ["--json", "--enable-inbound", "--apply", "--status"]
    : command === "govern" ? ["--enable-inbound", "--apply"]
    : command === "audit"
    ? ["--json"]
    : command === "init"
      ? ["--adopt", "--apply"]
      : command === "register"
        ? ["--apply"]
        : command === "associate"
          ? ["--replace", "--apply"]
          : []);
  const valueOptions = new Set(["--registry"]);
  if (command === "resolve") valueOptions.add("--id");
  if (command === "focus") for (const name of ["--view", "--subject"]) valueOptions.add(name);
  if (command === "govern") for (const name of ["--session", "--operation", "--remote", "--branch", "--resolution"]) valueOptions.add(name);
  if (command === "access" || command === "sync") for (const name of ["--session", "--governed"]) valueOptions.add(name);
  if (command === "sync") for (const name of ["--state-dir", "--resolution"]) valueOptions.add(name);
  if (command === "access") for (const name of ["--state-dir", "--remote", "--branch"]) valueOptions.add(name);
  if (command === "init") {
    for (const name of ["--vault-id", "--title", "--subject", "--write-policy", "--current-state-policy", "--history"]) valueOptions.add(name);
  }
  for (let index = 1; index < arguments_.length; index += 1) {
    const token = arguments_[index];
    if (token === undefined) continue;
    if (flags.has(token)) {
      if (token === "--json") options.json = true;
      else if (token === "--enable-inbound") options.enable_inbound = true;
      else if (token === "--status") options.status = true;
      else if (token === "--adopt") options.adopt = true;
      else if (token === "--apply") options.apply = true;
      else if (token === "--replace") options.replace = true;
      continue;
    }
    const equals = token.startsWith("--") ? token.indexOf("=") : -1;
    const name = equals > 0 ? token.slice(0, equals) : token;
    if (valueOptions.has(name)) {
      const value = equals > 0 ? token.slice(equals + 1) : arguments_[++index];
      if (!value || value.startsWith("--")) throw new Error(`${name} requires a value`);
      const key = name.slice(2).replaceAll("-", "_");
      if (key !== "subject" && Object.hasOwn(options, key)) throw new Error("duplicate " + name);
      if (key === "session" || key === "governed" || key === "operation" || key === "view" || key === "id") options[key] = value;
      else if (key === "subject") options.subject.push(value);
      else if (key === "resolution") options.resolution = value;
      else if (key === "state_dir") options.state_dir = value;
      else if (key === "remote") options.remote = value;
      else if (key === "branch") options.branch = value;
      else if (key === "registry") options.registry = value;
      else if (key === "vault_id") options.vault_id = value;
      else if (key === "title") options.title = value;
      else if (key === "write_policy") options.write_policy = value;
      else if (key === "current_state_policy") options.current_state_policy = value;
      else if (key === "history") options.history = value;
      continue;
    }
    if (token.startsWith("-")) throw new Error(`unrecognized argument: ${token}`);
    options.positional.push(token);
  }
  return options;
}

export function formatFindings(findings: Finding[], { json = false }: { json?: boolean } = {}): string {
  if (json) return `${JSON.stringify(findings, null, 2)}\n`;
  if (!findings.length) return "PASS no findings\n";
  return `${findings.map((item) => `${item.severity.toLocaleUpperCase().padEnd(7)} ${item.code}${item.path ? ` [${item.path}${item.line ? `:${item.line}` : ""}]` : ""}: ${item.message}`).join("\n")}\n`;
}

function requirePositionals(options: ParsedOptions, count: number, usage: string): void {
  if (options.positional.length !== count) throw new Error(usage.trim());
}

export async function runCli(
  arguments_: string[] = process.argv.slice(2),
  { cwd = process.cwd(), stdout = process.stdout, stderr = process.stderr, now = Date.now }: CliIo = {},
): Promise<number> {
  try {
    const options = parseArguments(arguments_);
    if (options.help) {
      stdout.write(options.command ? COMMAND_HELP[options.command] : HELP);
      return 0;
    }

    options.registry ??= defaultRegistryPath();
    if (options.command === "with-vault-lock") {
      if (options.positional.length > 1 || !options.executable?.length) throw new Error(COMMAND_HELP["with-vault-lock"].trim());
      const vault = resolveVault(options.positional[0] ?? null, { cwd, registryPath: options.registry });
      const [executable, ...args] = options.executable;
      const locked = await withVaultLock(vault.root, (trackWriter) => runLockedProcess(vault.root, executable!, args, trackWriter, { stdout, stderr }));
      if (!locked.acquired) { stderr.write("BUSY another task owns the vault mutation lock\n"); return 1; }
      return locked.value;
    }

    if (options.command === "govern" || options.command === "focus") {
      requirePositionals(options, 1, COMMAND_HELP[options.command]);
      const vault = resolveVault(options.positional[0]!, { cwd, registryPath: options.registry });
      if (options.subject.length > 1) throw new Error("choose one subject");
      const result = options.command === "govern"
        ? governanceEvidence(vault, options.operation ?? "", options)
        : selectFocus(vault, options.subject[0], options.view);
      stdout.write(result + "\n");
      return 0;
    }

    if (options.command === "sync") {
      if (options.positional.length > 1 || (options.status && options.resolution)) throw new Error(COMMAND_HELP.sync.trim());
      const vault = resolveVault(options.positional[0] ?? null, { cwd, registryPath: options.registry });
      if (!options.status) requireGovernance(vault, "sync", options);
      const result = await synchronizeVault(vault, { governance: options, stateDir: options.state_dir, statusOnly: options.status === true, now });
      stdout.write(options.json ? `${JSON.stringify(result)}\n` : `${result.status} ${vault.root}\n`);
      return 0;
    }

    if (options.command === "access") {
      if (options.positional.length > 1) throw new Error(COMMAND_HELP.access.trim());
      const context = { cwd, registryPath: options.registry };
      const vault = options.positional[0] ? resolveVault(options.positional[0], context) : resolveApplicableVault(context);
      if (!options.enable_inbound && (options.apply || options.remote || options.branch)) throw new Error("--apply, --remote and --branch require --enable-inbound");
      if (options.enable_inbound && options.status) throw new Error("--status cannot enable inbound access");
      if (options.enable_inbound && (!vault || !options.remote || !options.branch)) throw new Error("enabling inbound requires a vault, --remote and --branch");
      if (vault && !options.status) requireGovernance(vault, "access", options);
      const result = options.enable_inbound && vault
        ? await configureInbound(vault, options.remote!, options.branch!, options.apply === true, options)
        : vault ? await accessVault(vault, { governance: options, stateDir: options.state_dir, now, statusOnly: options.status === true })
          : { schema_version: 1, root: null, status: "not-applicable" };
      const qualifier = "freshness" in result ? ` (${result.freshness} observation)` : "";
      stdout.write(options.json ? `${JSON.stringify(result)}\n` : `${result.status}${qualifier}${result.root ? ` ${result.root}` : ""}\n`);
      return 0;
    }

    if (options.command === "audit") {
      if (options.positional.length > 1) throw new Error(COMMAND_HELP.audit.trim());
      const vault = resolveVault(options.positional[0] ?? null, { cwd, registryPath: options.registry });
      const findings = await auditVault(vault, { registryPath: options.registry });
      stdout.write(formatFindings(findings, { json: options.json === true }));
      return findings.some((item) => item.severity === "error") ? 1 : 0;
    }
    if (options.command === "resolve") {
      if (options.id) {
        requirePositionals(options, 0, COMMAND_HELP.resolve);
        stdout.write(resolveId(options.id, options.registry).root + "\n");
        return 0;
      }
      if (options.positional.length > 1) throw new Error(COMMAND_HELP.resolve.trim());
      stdout.write(`${resolveVault(options.positional[0] ?? null, { cwd, registryPath: options.registry }).root}\n`);
      return 0;
    }
    if (options.command === "probe") {
      requirePositionals(options, 0, COMMAND_HELP.probe);
      const vault = resolveApplicableVault({ cwd, registryPath: options.registry });
      stdout.write(vault ? `${vault.root}\n` : "NO_APPLICABLE_VAULT\n");
      return 0;
    }
    if (options.command === "register") {
      requirePositionals(options, 2, COMMAND_HELP.register);
      const vaultId = options.positional[0]!;
      const vaultPath = options.positional[1]!;
      const [registryPath, rendered] = registerVault(vaultId, vaultPath, { registryPath: options.registry, apply: options.apply === true });
      if (options.apply) stdout.write(`registered ${vaultId} in ${registryPath}\n`);
      else stdout.write(`DRY RUN would write ${registryPath}\n\n${rendered}`);
      return 0;
    }
    if (options.command === "associate") {
      requirePositionals(options, 2, COMMAND_HELP.associate);
      const vaultId = options.positional[0]!;
      const projectPath = options.positional[1]!;
      const [registryPath, rendered, projectRoot] = associateProject(vaultId, projectPath, {
        registryPath: options.registry,
        apply: options.apply === true,
        replace: options.replace === true,
      });
      if (options.apply) stdout.write(`associated ${projectRoot} with ${vaultId} in ${registryPath}\n`);
      else stdout.write(`DRY RUN would associate ${projectRoot} with ${vaultId} in ${registryPath}\n\n${rendered}`);
      return 0;
    }

    requirePositionals(options, 1, COMMAND_HELP.init);
    if (!options.vault_id) throw new Error("--vault-id is required");
    if (!options.title) throw new Error("--title is required");
    if (!options.subject.length) throw new Error("--subject is required");
    const writePolicy = options.write_policy ?? "proactive-durable-capture";
    const currentStatePolicy = options.current_state_policy ?? "maintain-after-material-change";
    const historyType = options.history ?? "none";
    if (!isWritePolicy(writePolicy)) throw new Error(`unsupported write policy: ${writePolicy}`);
    if (!isCurrentStatePolicy(currentStatePolicy)) throw new Error(`unsupported current-state policy: ${currentStatePolicy}`);
    if (!isHistoryType(historyType)) throw new Error(`unsupported history type: ${historyType}`);
    const root = path.resolve(expandHome(options.positional[0]!));
    const contract = buildContract(root, {
      vaultId: options.vault_id,
      title: options.title,
      subjects: options.subject,
      writePolicy,
      currentStatePolicy,
      historyType,
      adopt: options.adopt === true,
    });
    const findings = validateContractData(contract);
    if (findings.some((item) => item.severity === "error")) {
      stdout.write(formatFindings(findings));
      return 1;
    }
    const [contractPath, rendered] = initializeVault(root, { contract, adopt: options.adopt === true, apply: options.apply === true });
    if (options.apply) stdout.write(`created ${contractPath}\n`);
    else stdout.write(`DRY RUN would create ${contractPath}\n\n${rendered}`);
    return 0;
  } catch (error) {
    stderr.write(`ERROR ${errorMessage(error)}\n`);
    return 2;
  }
}
