import type { preValidationAsyncHookHandler } from "fastify";
import Joi from "joi";
import type { TenderFilters } from "../../repositories/tenderRepository";

// La page n'est pas un filtre : elle reste en texte et le contrôleur la traite
export type TenderListQuery = TenderFilters & { page?: string };

// Filtres de GET /api/references (RG8), tous facultatifs et cumulables.
// Les valeurs de l'URL arrivent en texte : Joi les convertit en nombres.
// Un filtre absent vaut null (default) : le dépôt reçoit toujours les 6 filtres.
const tenderFiltersSchema = Joi.object<TenderFilters>({
  divisionId: Joi.number().integer().min(1).default(null).messages({
    "number.base": "Division : identifiant invalide.",
    "number.integer": "Division : identifiant invalide.",
    "number.min": "Division : identifiant invalide.",
  }),
  communityId: Joi.number().integer().min(1).default(null).messages({
    "number.base": "Collectivité : identifiant invalide.",
    "number.integer": "Collectivité : identifiant invalide.",
    "number.min": "Collectivité : identifiant invalide.",
  }),
  // Année de la date d'envoi, sur 4 chiffres
  year: Joi.number().integer().min(1000).max(9999).default(null).messages({
    "number.base": "Année : format invalide.",
    "number.integer": "Année : format invalide.",
    "number.min": "Année : format invalide.",
    "number.max": "Année : format invalide.",
  }),
  minAmount: Joi.number().min(0).default(null).messages({
    "number.base": "Montant minimum : format invalide.",
    "number.min": "Montant minimum : doit être positif.",
  }),
  // Si le minimum est un nombre (pas null), le maximum ne peut pas lui être inférieur
  maxAmount: Joi.number()
    .min(0)
    .default(null)
    .messages({
      "number.base": "Montant maximum : format invalide.",
      "number.min": "Montant maximum : doit être positif.",
    })
    .when("minAmount", {
      is: Joi.number(),
      // biome-ignore lint/suspicious/noThenProperty: option « then » de Joi.when, pas une promesse
      then: Joi.number().min(Joi.ref("minAmount")).messages({
        "number.min":
          "Montant maximum : doit être supérieur ou égal au montant minimum.",
      }),
    }),
  // Les 4 valeurs de la contrainte CHECK de tenders.result
  result: Joi.string()
    .valid("Remportée", "Perdue", "En cours", "En suspens")
    .default(null)
    .messages({
      "string.base": "Résultat : valeur invalide.",
      "any.only": "Résultat : valeur invalide.",
    }),
}).messages({ "object.unknown": "Paramètre non autorisé." });

// Valide les filtres avant tenderController.browse : 400 avec les messages en français si un filtre est invalide,
// sinon remplace la query par les filtres convertis par Joi, et la page telle qu'elle est arrivée.
export const validateTenderFilters: preValidationAsyncHookHandler = async (
  req,
  rep,
) => {
  const { page, ...filters } = req.query as TenderListQuery;
  const { error, value } = tenderFiltersSchema.validate(filters, {
    abortEarly: false,
  });
  if (error) {
    return rep
      .status(400)
      .send({ message: error.details.map((d) => d.message).join(" ") });
  }
  req.query = { ...value, page };
};
