import type { TenderCreateBody } from "../middlewares/schemas/tenderSchema";
import communityRepository from "../repositories/communityRepository";
import consultationRepository from "../repositories/consultationRepository";
import divisionRepository from "../repositories/divisionRepository";
import subjectRepository from "../repositories/subjectRepository";
import type { TenderToCreate } from "../repositories/tenderRepository";

// Réponse du service au contrôleur : soit la référence prête à être enregistrée,
// soit l'erreur à renvoyer au client (code et message en français)
export type TenderCheckResult =
  | { error: false; tender: TenderToCreate }
  | { error: true; status: number; message: string };

// RG17 : montant final d'une AO conclue, arrondi au centime.
// Sans remise, c'est le montant proposé ; avec une remise, montant proposé × (1 - remise / 100).
// Le calcul se fait en centimes entiers : en JavaScript, 0.1 + 0.2 vaut 0.30000000000000004.
export const calcFinalAmount = (
  quotePrice: number,
  discount: number | null,
): number => {
  if (discount === null) {
    return quotePrice;
  }

  const quotePriceInCents = Math.round(quotePrice * 100);
  const finalAmountInCents = Math.round(
    (quotePriceInCents * (100 - discount)) / 100,
  );
  return finalAmountInCents / 100;
};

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

  // RG16 : cabinet retenu et prix du concurrent gagnant selon le résultat.
  // Remportée : le cabinet retenu est SPQR (accepté s'il est envoyé, posé par le serveur sinon), sans prix concurrent.
  // Perdue : cabinet retenu et prix concurrent facultatifs, saisis par l'utilisateur.
  // En cours ou En suspens : ni cabinet retenu, ni prix concurrent.
  let winnerName = body.winnerName;

  if (body.result === "Remportée") {
    if (body.winnerName !== null && body.winnerName !== "SPQR") {
      errors.push("Cabinet retenu : SPQR pour un résultat Remportée.");
    }
    if (body.winPrice !== null) {
      errors.push(
        "Prix concurrent gagnant : seulement pour un résultat Perdue.",
      );
    }
    winnerName = "SPQR";
  }

  if (!isConcluded) {
    if (body.winnerName !== null) {
      errors.push(
        "Cabinet retenu : seulement pour un résultat Remportée ou Perdue.",
      );
    }
    if (body.winPrice !== null) {
      errors.push(
        "Prix concurrent gagnant : seulement pour un résultat Perdue.",
      );
    }
  }

  // RG17 : la remise, facultative, ne s'applique qu'à une AO remportée
  if (body.result !== "Remportée" && body.discount !== null) {
    errors.push("Remise : seulement pour un résultat Remportée.");
  }

  if (errors.length > 0) {
    return { error: true, status: 400, message: errors.join(" ") };
  }

  // RG17 : le montant final n'est connu qu'au retour du client (AO conclue) ;
  // pour une AO en cours ou en suspens, il reste vide et le montant proposé est affiché
  let finalAmount: number | null = null;
  if (isConcluded) {
    finalAmount = calcFinalAmount(body.quotePrice, body.discount);
  }

  return { error: false, tender: { ...body, winnerName, finalAmount } };
};
