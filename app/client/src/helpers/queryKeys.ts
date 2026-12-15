// Clés TanStack Query, nommées comme les domaines du back (« account » = l'utilisateur connecté).
// Toute clé d'un domaine commence par son nom, pour qu'invalidateQueries rafraîchisse le domaine entier.
export const queryKeys = {
  account: ["account"],
  tender: ["tender"],
  nomenclature: ["nomenclature"],
  user: ["user"],
  assignment: ["assignment"],
  request: ["request"],
  comment: ["comment"],
  notification: ["notification"],
} as const;
