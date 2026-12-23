import type { preValidationAsyncHookHandler } from "fastify";
import Joi from "joi";

export type LoginBody = { email: string; password: string };

// Corps de POST /api/auth/login. L'email est vérifié avec la liste officielle des extensions (.com, .fr...).
// Les règles de complexité du mot de passe sont vérifiées à la création du compte (G3) :
// ici, on vérifie seulement sa longueur, de 12 à 20 caractères comme à la création.
const loginBodySchema = Joi.object<LoginBody>({
  email: Joi.string().trim().lowercase().email().max(50).required().messages({
    "string.base": "Email : format invalide.",
    "string.empty": "Email : le champ est obligatoire.",
    "string.email": "Email : format invalide.",
    "string.max": "Email : maximum 50 caractères.",
    "any.required": "Email : le champ est obligatoire.",
  }),
  password: Joi.string().min(12).max(20).required().messages({
    "string.base": "Mot de passe : format invalide.",
    "string.empty": "Mot de passe : le champ est obligatoire.",
    "string.min": "Mot de passe : minimum 12 caractères.",
    "string.max": "Mot de passe : maximum 20 caractères.",
    "any.required": "Mot de passe : le champ est obligatoire.",
  }),
})
  .required()
  .messages({
    "any.required": "Email et mot de passe requis.",
    "object.base": "Email et mot de passe requis.",
    "object.unknown": "Champ non autorisé.",
  });

// Valide le corps avant auth.login : 400 avec les messages en français si le corps est invalide,
// sinon remplace le corps par la valeur nettoyée par Joi (email sans espaces, en minuscules).
export const validateLoginBody: preValidationAsyncHookHandler = async (
  req,
  rep,
) => {
  const { error, value } = loginBodySchema.validate(req.body, {
    abortEarly: false,
  });
  if (error) {
    return rep
      .status(400)
      .send({ message: error.details.map((d) => d.message).join(" ") });
  }
  req.body = value;
};
