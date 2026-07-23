/* Picks the active repository. Real Supabase when configured; otherwise the
   localStorage demo repo so the app runs with zero setup. */
import { isSupabaseConfigured } from "@/lib/supabase";
import { createMockRepo } from "./mockRepo";
import { createSupabaseRepo } from "./supabaseRepo";
import type { SitaraRepo } from "./repository";

export const repo: SitaraRepo = isSupabaseConfigured
  ? createSupabaseRepo()
  : createMockRepo();

export { isSupabaseConfigured };
export type {
  SitaraRepo,
  FamilySnapshot,
  RedeemResult,
  VerifyResult,
  NewTaskInput,
  NewRewardInput,
  DeclineResult,
  BonusResult,
} from "./repository";
