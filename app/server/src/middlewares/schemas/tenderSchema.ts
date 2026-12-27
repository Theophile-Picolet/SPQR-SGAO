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

// Corps de POST /api/references (création d'une référence, RG2)
export type TenderCreateBody = {
  divisionId: number;
  communityId: number;
  subjectId: number;
  consultationId: number;
  consultationDetail: string | null;
  sendDate: string;
  returnDate: string | null;
  quotePrice: number;
  result: string;
  discount: number | null;
  pricePosition: string | null;
  techPosition: string | null;
  note: string | null;
  winPrice: number | null;
  winnerName: string | null;
};

// Format des dates reçues du sélecteur de date du front : AAAA-MM-JJ
const tenderDateFormat = /^\d{4}-\d{2}-\d{2}$/;

// Montant maximal des colonnes DECIMAL(12, 2) : 10 chiffres avant la virgule
const tenderAmountMax = 9999999999.99;

// Schéma de création : Joi ne vérifie que le format de chaque champ (type, obligatoire, min, max).
// Les règles de gestion (valeurs actives en base, champs qui dépendent du résultat ou du type
// de consultation) sont vérifiées ensuite par tenderService.
// Les champs facultatifs absents valent null (default) : le service reçoit toujours tous les champs.
const tenderCreateBodySchema = Joi.object<TenderCreateBody>({
  divisionId: Joi.number().integer().min(1).required().messages({
    "any.required": "Division : obligatoire.",
    "number.base": "Division : identifiant invalide.",
    "number.integer": "Division : identifiant invalide.",
    "number.min": "Division : identifiant invalide.",
  }),
  communityId: Joi.number().integer().min(1).required().messages({
    "any.required": "Collectivité : obligatoire.",
    "number.base": "Collectivité : identifiant invalide.",
    "number.integer": "Collectivité : identifiant invalide.",
    "number.min": "Collectivité : identifiant invalide.",
  }),
  subjectId: Joi.number().integer().min(1).required().messages({
    "any.required": "Sujet : obligatoire.",
    "number.base": "Sujet : identifiant invalide.",
    "number.integer": "Sujet : identifiant invalide.",
    "number.min": "Sujet : identifiant invalide.",
  }),
  consultationId: Joi.number().integer().min(1).required().messages({
    "any.required": "Type de consultation : obligatoire.",
    "number.base": "Type de consultation : identifiant invalide.",
    "number.integer": "Type de consultation : identifiant invalide.",
    "number.min": "Type de consultation : identifiant invalide.",
  }),
  consultationDetail: Joi.string()
    .trim()
    .max(255)
    .allow(null)
    .default(null)
    .messages({
      "string.base": "Précision : format invalide.",
      "string.empty": "Précision : ne peut pas être vide.",
      "string.max": "Précision : 255 caractères au plus.",
    }),
  sendDate: Joi.string().pattern(tenderDateFormat).required().messages({
    "any.required": "Date d'envoi : obligatoire.",
    "string.base": "Date d'envoi : format invalide.",
    "string.empty": "Date d'envoi : obligatoire.",
    "string.pattern.base": "Date d'envoi : format invalide (AAAA-MM-JJ).",
  }),
  returnDate: Joi.string()
    .pattern(tenderDateFormat)
    .allow(null)
    .default(null)
    .messages({
      "string.base": "Date de retour : format invalide.",
      "string.empty": "Date de retour : ne peut pas être vide.",
      "string.pattern.base": "Date de retour : format invalide (AAAA-MM-JJ).",
    }),
  quotePrice: Joi.number()
    .positive()
    .precision(2)
    .max(tenderAmountMax)
    .required()
    .messages({
      "any.required": "Montant HT : obligatoire.",
      "number.base": "Montant HT : format invalide.",
      "number.positive": "Montant HT : doit être supérieur à 0.",
      "number.max": "Montant HT : trop élevé.",
    }),
  // Les 4 valeurs de la contrainte CHECK de tenders.result
  result: Joi.string()
    .valid("Remportée", "Perdue", "En cours", "En suspens")
    .required()
    .messages({
      "any.required": "Résultat : obligatoire.",
      "string.base": "Résultat : valeur invalide.",
      "any.only": "Résultat : valeur invalide.",
    }),
  // Remise en %, colonne DECIMAL(5, 2) : de 0 à 100. Réservée à une AO remportée (contrôle du service, RG17)
  discount: Joi.number()
    .min(0)
    .max(100)
    .precision(2)
    .allow(null)
    .default(null)
    .messages({
      "number.base": "Remise : format invalide.",
      "number.min": "Remise : entre 0 et 100 %.",
      "number.max": "Remise : entre 0 et 100 %.",
    }),
  // Positionnements : texte libre, sans structure imposée (ex. « 19,34/40 »)
  pricePosition: Joi.string().trim().allow(null).default(null).messages({
    "string.base": "Positionnement prix : format invalide.",
    "string.empty": "Positionnement prix : ne peut pas être vide.",
  }),
  techPosition: Joi.string().trim().allow(null).default(null).messages({
    "string.base": "Positionnement technique : format invalide.",
    "string.empty": "Positionnement technique : ne peut pas être vide.",
  }),
  note: Joi.string().trim().allow(null).default(null).messages({
    "string.base": "Notes : format invalide.",
    "string.empty": "Notes : ne peuvent pas être vides.",
  }),
  winPrice: Joi.number()
    .positive()
    .precision(2)
    .max(tenderAmountMax)
    .allow(null)
    .default(null)
    .messages({
      "number.base": "Prix concurrent gagnant : format invalide.",
      "number.positive": "Prix concurrent gagnant : doit être supérieur à 0.",
      "number.max": "Prix concurrent gagnant : trop élevé.",
    }),
  winnerName: Joi.string().trim().max(255).allow(null).default(null).messages({
    "string.base": "Cabinet retenu : format invalide.",
    "string.empty": "Cabinet retenu : ne peut pas être vide.",
    "string.max": "Cabinet retenu : 255 caractères au plus.",
  }),
}).messages({ "object.unknown": "Champ non autorisé." });

// Valide le corps avant tenderController.add : 400 avec les messages en français si un champ est invalide,
// sinon remplace le corps par les valeurs nettoyées par Joi (espaces retirés, null par défaut).
export const validateTenderCreateBody: preValidationAsyncHookHandler = async (
  req,
  rep,
) => {
  const { error, value } = tenderCreateBodySchema.validate(req.body, {
    abortEarly: false,
  });
  if (error) {
    return rep
      .status(400)
      .send({ message: error.details.map((d) => d.message).join(" ") });
  }
  req.body = value;
};
