/**
 * MCP tool hints. Read-only tools let clients skip confirmation prompts.
 * Tools without READ_ONLY (create, deploy, restart, settings) are only
 * registered when HOSTMAN_ALLOW_WRITES=true.
 */
export const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

export const WRITE = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
};

/** Interrupts a running app or deploy. */
export const DISRUPTIVE_WRITE = { ...WRITE, destructiveHint: true };
