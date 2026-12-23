#!/usr/bin/env node
/**
 * Official Antigravity lifecycle hook handler for yueying-folio-theme.
 * Strictly read-only observation: maps hook events to pet moods and writes
 * an atomic JSON state file inside plugin data dir, always exiting 0 with `{}`.
 */
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

function stateFilePath() {
  const base =
    process.env.PLUGIN_DATA ||
    join(homedir(), '.gemini', 'antigravity', 'plugin_data', 'yueying-folio-theme');
  return {
    dir: base,
    file: join(base, 'pet-state.json'),
    disabledFlag: join(base, 'pet-disabled'),
  };
}

if (existsSync(stateFilePath().disabledFlag)) {
  process.stdout.write('{}\n');
  process.exit(0);
}

function classifyTool(toolName = '') {
  const name = String(toolName).toLowerCase();
  if (!name) return 'thinking';
  if (
    /write|edit|apply_edits|run_command|run_checks|terminal|bash|exec|create|delete|patch/.test(name)
  ) {
    return 'coding';
  }
  if (
    /read|search|outline|slice|list_resources|browser|fetch|grep|find|glob|inspect/.test(name)
  ) {
    return 'reading';
  }
  return 'thinking';
}

function deriveState(payload) {
  const event = String(payload?.hookEventName || '');
  const toolName = String(payload?.toolCall?.name || payload?.toolName || '');
  const summary = String(payload?.toolCall?.arguments?.toolSummary || '').slice(0, 48);
  const now = Date.now();

  let mood = 'idle';
  let label = '赏梅静候';

  if (event === 'SessionStart') {
    mood = 'greeting';
    label = '新卷启封';
  } else if (event === 'PreInvocation') {
    mood = 'thinking';
    label = '托腮凝思';
  } else if (event === 'PreToolUse') {
    mood = classifyTool(toolName);
    label = mood === 'coding' ? '案前挥毫' : mood === 'reading' ? '展卷查阅' : '统筹推演';
  } else if (event === 'PostToolUse') {
    const failed = Boolean(payload?.toolResult?.isError || payload?.error);
    mood = failed ? 'shy' : classifyTool(toolName);
    label = failed ? '偶有小恙' : mood === 'coding' ? '落笔暂歇' : '阅毕收卷';
  } else if (event === 'PostInvocation') {
    mood = 'thinking';
    label = '斟酌文句';
  } else if (event === 'Stop') {
    mood = 'done';
    label = '大功告成';
  }

  return {
    mood,
    label,
    event,
    toolName,
    summary,
    modelName: String(payload?.modelName || '').slice(0, 48),
    conversationId: String(payload?.rootConversationId || payload?.conversationId || '').slice(0, 64),
    updatedAt: now,
  };
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  if (raw.length < 262144) raw += chunk;
});
process.stdin.on('end', () => {
  try {
    const payload = raw.trim() ? JSON.parse(raw) : {};
    const state = deriveState(payload);
    const { dir, file } = stateFilePath();
    mkdirSync(dir, { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(state), 'utf8');
    renameSync(tmp, file);
  } catch {
    // Fail-open by contract: never block or slow down the agent loop.
  }
  process.stdout.write('{}\n');
});
