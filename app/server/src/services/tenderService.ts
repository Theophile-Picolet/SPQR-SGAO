import type { TenderCreateBody } from "../middlewares/schemas/tenderSchema";
import communityRepository from "../repositories/communityRepository";
import consultationRepository from "../repositories/consultationRepository";
import divisionRepository from "../repositories/divisionRepository";
import subjectRepository from "../repositories/subjectRepository";

// Réponse du service au contrôleur : soit la référence prête à être enregistrée,
// soit l'erreur à renvoyer au client (code et message en français)
export type TenderCheckResult =
  | { error: false; tender: TenderCreateBody }
  | { error: true; status: number; message: string };

// Règles de gestion de la création d'une référence, appliquées après Joi (qui ne contrôle que le format).
// Toutes les erreurs trouvées sont réunies dans un seul message, comme pour Joi.
export const checkCreate = async (
  body: TenderCreateBody,
): Promise<TenderCheckResult> => {
  const errors: string[] = [];

  // RG14 : chaque valeur de nomenclature choisie doit exister et être active
  const division = await divisionRepository.readActiveById(body.divisionId);
  if (division === null) {
    errors.push("Division : valeur inexistante ou désactivée.");
  }

  const community = await communityRepository.readActiveById(body.communityId);
  if (community === null) {
    errors.push("Collectivité : valeur inexistante ou désactivée.");
  }

  const subject = await subjectRepository.readActiveById(body.subjectId);
  if (subject === null) {
    errors.push("Sujet : valeur inexistante ou désactivée.");
  }

  const consultation = await consultationRepository.readActiveById(
    body.consultationId,
  );
  if (consultation === null) {
    errors.push("Type de consultation : valeur inexistante ou désactivée.");
  }

  // RG18 : la précision est obligatoire pour le type « Autre », et refusée pour les autres types
  if (consultation !== null) {
    const isOtherType = consultation.label === "Autre";

    if (isOtherType && body.consultationDetail === null) {
      errors.push("Précision : obligatoire pour le type Autre.");
    }
    if (!isOtherType && body.consultationDetail !== null) {
      errors.push("Précision : seulement pour le type Autre.");
    }
  }

  // RG19 : la date de retour est obligatoire pour une AO conclue (Remportée ou Perdue),
  // et refusée pour une AO sans réponse (En cours ou En suspens)
  const isConcluded = body.result === "Remportée" || body.result === "Perdue";

  if (isConcluded && body.returnDate === null) {
    errors.push(
      "Date de retour : obligatoire pour un résultat Remportée ou Perdue.",
    );
  }
  if (!isConcluded && body.returnDate !== null) {
    errors.push(
      "Date de retour : seulement pour un résultat Remportée ou Perdue.",
    );
  }

  if (errors.length > 0) {
    return { error: true, status: 400, message: errors.join(" ") };
  }

  return { error: false, tender: body };
};
