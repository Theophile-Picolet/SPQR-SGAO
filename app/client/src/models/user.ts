// Rôles d'un compte, les mêmes que côté serveur (users.role)
export type Role = "consultant" | "manager" | "admin";

// Utilisateur connecté, tel que le renvoient POST /api/auth/login et GET /api/auth/account
export type SessionUser = {
  id: number;
  name: string;
  role: Role;
};
