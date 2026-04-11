import { supabase } from "../lib/supabase";

/**
 * MVP play counting (by design, lightweight — not abuse-resistant):
 * - One increment per track ID per full page session (in-memory Set). Refresh clears it.
 * - No device fingerprinting, IP checks, or duplicate server-side dedupe beyond the RPC row update.
 * - Counts are best-effort: client failures or ad blockers can skip an increment.
 * - Heavier analytics / anti-fraud would require new backend design — out of scope for this MVP.
 */
const playedTrackIds = new Set();

/** Matches Postgres uuid text (v4-style); rejects mock ids like ATL-tr-1. */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Increment plays once per browser session per track (real UUID rows only).
 * @returns {Promise<boolean>} true if an increment was sent and completed without error
 */
export async function incrementPlayCount(trackId) {
  if (trackId == null || playedTrackIds.has(trackId)) return false;

  const sid = String(trackId);
  if (!UUID_RE.test(sid)) return false;

  playedTrackIds.add(trackId);

  const { error } = await supabase.rpc("increment_plays", { track_id: sid });

  if (error) {
    console.warn("[trackPlays] increment_plays:", error.message);
    return false;
  }
  return true;
}
