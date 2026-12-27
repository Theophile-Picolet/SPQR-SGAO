import type { TenderCreateBody } from "../../src/middlewares/schemas/tenderSchema";
import communityRepository from "../../src/repositories/communityRepository";
import consultationRepository from "../../src/repositories/consultationRepository";
import divisionRepository from "../../src/repositories/divisionRepository";
import subjectRepository from "../../src/repositories/subjectRepository";
import { checkCreate } from "../../src/services/tenderService";

jest.mock("../../src/repositories/divisionRepository");
jest.mock("../../src/repositories/communityRepository");
jest.mock("../../src/repositories/subjectRepository");
jest.mock("../../src/repositories/consultationRepository");

const mockedDivision = jest.mocked(divisionRepository.readActiveById);
const mockedCommunity = jest.mocked(communityRepository.readActiveById);
const mockedSubject = jest.mocked(subjectRepository.readActiveById);
const mockedConsultation = jest.mocked(consultationRepository.readActiveById);

// Corps valide tel que Joi le transmet : AO en cours, type Direct, sans date de retour ni précision
const validBody: TenderCreateBody = {
  divisionId: 1,
  communityId: 2,
  subjectId: 3,
  consultationId: 4,
  consultationDetail: null,
  sendDate: "2026-11-02",
  returnDate: null,
  quotePrice: 15000,
  result: "En cours",
  note: null,
  winPrice: null,
  winnerName: null,
};

// Par défaut, toutes les valeurs de nomenclature existent et sont actives
beforeEach(() => {
  mockedDivision.mockResolvedValue({ id: 1, label: "Finances" });
  mockedCommunity.mockResolvedValue({ id: 2, label: "Commune de Brumelin" });
  mockedSubject.mockResolvedValue({ id: 3, label: "Contrôle de gestion" });
  mockedConsultation.mockResolvedValue({ id: 4, label: "Direct" });
});

afterEach(() => {
  jest.resetAllMocks();
});

describe("tenderService.checkCreate", () => {
  it("renvoie la référence telle quelle quand toutes les règles sont respectées", async () => {
    const checked = await checkCreate(validBody);

    expect(checked).toEqual({ error: false, tender: validBody });
    expect(mockedDivision).toHaveBeenCalledWith(1);
    expect(mockedCommunity).toHaveBeenCalledWith(2);
    expect(mockedSubject).toHaveBeenCalledWith(3);
    expect(mockedConsultation).toHaveBeenCalledWith(4);
  });

  describe("RG14 : valeurs de nomenclature existantes et actives", () => {
    it("refuse une division inexistante ou désactivée", async () => {
      mockedDivision.mockResolvedValue(null);

      const checked = await checkCreate(validBody);

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Division : valeur inexistante ou désactivée.",
      });
    });

    it("refuse une collectivité inexistante ou désactivée", async () => {
      mockedCommunity.mockResolvedValue(null);

      const checked = await checkCreate(validBody);

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Collectivité : valeur inexistante ou désactivée.",
      });
    });

    it("refuse un sujet inexistant ou désactivé", async () => {
      mockedSubject.mockResolvedValue(null);

      const checked = await checkCreate(validBody);

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Sujet : valeur inexistante ou désactivée.",
      });
    });

    it("refuse un type de consultation inexistant ou désactivé, sans contrôler la précision", async () => {
      mockedConsultation.mockResolvedValue(null);

      const checked = await checkCreate({
        ...validBody,
        consultationDetail: "Accord-cadre régional",
      });

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Type de consultation : valeur inexistante ou désactivée.",
      });
    });
  });

  describe("RG18 : précision du type de consultation « Autre »", () => {
    it("accepte le type Autre avec une précision", async () => {
      mockedConsultation.mockResolvedValue({ id: 4, label: "Autre" });
      const body = {
        ...validBody,
        consultationDetail: "Accord-cadre régional",
      };

      const checked = await checkCreate(body);

      expect(checked).toEqual({ error: false, tender: body });
    });

    it("refuse le type Autre sans précision", async () => {
      mockedConsultation.mockResolvedValue({ id: 4, label: "Autre" });

      const checked = await checkCreate(validBody);

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Précision : obligatoire pour le type Autre.",
      });
    });

    it("refuse une précision pour un autre type que Autre", async () => {
      const checked = await checkCreate({
        ...validBody,
        consultationDetail: "Accord-cadre régional",
      });

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Précision : seulement pour le type Autre.",
      });
    });
  });

  describe("RG19 : date de retour selon le résultat", () => {
    it.each(["Remportée", "Perdue"])(
      "accepte une date de retour pour le résultat %s",
      async (result) => {
        const body = { ...validBody, result, returnDate: "2026-12-15" };

        const checked = await checkCreate(body);

        expect(checked).toEqual({ error: false, tender: body });
      },
    );

    it.each(["Remportée", "Perdue"])(
      "refuse le résultat %s sans date de retour",
      async (result) => {
        const checked = await checkCreate({ ...validBody, result });

        expect(checked).toEqual({
          error: true,
          status: 400,
          message:
            "Date de retour : obligatoire pour un résultat Remportée ou Perdue.",
        });
      },
    );

    it.each(["En cours", "En suspens"])(
      "refuse une date de retour pour le résultat %s",
      async (result) => {
        const checked = await checkCreate({
          ...validBody,
          result,
          returnDate: "2026-12-15",
        });

        expect(checked).toEqual({
          error: true,
          status: 400,
          message:
            "Date de retour : seulement pour un résultat Remportée ou Perdue.",
        });
      },
    );
  });

  it("réunit toutes les erreurs trouvées dans un seul message", async () => {
    mockedDivision.mockResolvedValue(null);
    mockedConsultation.mockResolvedValue({ id: 4, label: "Autre" });

    const checked = await checkCreate({ ...validBody, result: "Perdue" });

    expect(checked).toEqual({
      error: true,
      status: 400,
      message:
        "Division : valeur inexistante ou désactivée. " +
        "Précision : obligatoire pour le type Autre. " +
        "Date de retour : obligatoire pour un résultat Remportée ou Perdue.",
    });
  });
});
