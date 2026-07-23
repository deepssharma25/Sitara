/* What each household role may actually do. Sitara models a grandparent and a
   household helper as first-class members because that is how Indian homes run
   — but a role is only meaningful once it carries real permissions.

   The shape of the rules:
   - Everyone trusted with a child's chores can VERIFY. That is the job a Dadi
     or a didi is genuinely doing all day, and it is what keeps wait times low.
   - Assigning work is a parenting decision, so a grandparent shares it; a
     helper does not direct the children's duties.
   - The star economy (prices, limits, granting privileges) stays with parents.
     It is the family's value system, not a day-to-day operational task. */
import type { Role } from "./types";

export interface Permissions {
  /** Approve a finished chore or send it back. */
  verify: boolean;
  /** Give a child a new chore. */
  assign: boolean;
  /** Hand out a complimentary "bonus" star as extra appreciation. */
  grantBonus: boolean;
  /** Tune prices/limits and approve redeemed coupons. */
  manageRewards: boolean;
  /** Change household-wide settings and members. */
  manageHousehold: boolean;
}

export type AdultRole = Exclude<Role, "kid">;

// Everyone trusted with the children can appreciate them with a bonus star —
// that warmth from a Dadi or a didi is exactly what the household model is for.
export const ROLE_PERMISSIONS: Record<AdultRole, Permissions> = {
  parent: { verify: true, assign: true, grantBonus: true, manageRewards: true, manageHousehold: true },
  grandparent: { verify: true, assign: true, grantBonus: true, manageRewards: false, manageHousehold: false },
  helper: { verify: true, assign: false, grantBonus: true, manageRewards: false, manageHousehold: false },
};

export const NO_PERMISSIONS: Permissions = {
  verify: false,
  assign: false,
  grantBonus: false,
  manageRewards: false,
  manageHousehold: false,
};

export function permissionsFor(role: AdultRole | undefined): Permissions {
  return role ? ROLE_PERMISSIONS[role] : NO_PERMISSIONS;
}

/** The permission keys, in the order they read best in the UI. */
export const PERMISSION_KEYS: (keyof Permissions)[] = [
  "verify",
  "assign",
  "grantBonus",
  "manageRewards",
  "manageHousehold",
];
