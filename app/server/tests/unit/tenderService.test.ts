import type { TenderCreateBody } from "../../src/middlewares/schemas/tenderSchema";
import communityRepository from "../../src/repositories/communityRepository";
import consultationRepository from "../../src/repositories/consultationRepository";
import divisionRepository from "../../src/repositories/divisionRepository";
import subjectRepository from "../../src/repositories/subjectRepository";
import { calcFinalAmount, checkCreate } from "../../src/services/tenderService";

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
  discount: null,
  pricePosition: null,
  techPosition: null,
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
  it("renvoie la référence, sans montant final pour une AO en cours, quand toutes les règles sont respectées", async () => {
    const checked = await checkCreate(validBody);

    expect(checked).toEqual({
      error: false,
      tender: { ...validBody, finalAmount: null },
    });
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

      expect(checked).toEqual({
        error: false,
        tender: { ...body, finalAmount: null },
      });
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
    it("accepte une date de retour pour le résultat Perdue", async () => {
      const body = { ...validBody, result: "Perdue", returnDate: "2026-12-15" };

      const checked = await checkCreate(body);

      expect(checked).toEqual({
        error: false,
        tender: { ...body, finalAmount: 15000 },
      });
    });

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

  describe("RG16 : cabinet retenu et prix concurrent selon le résultat", () => {
    // AO remportée valide : la date de retour est obligatoire (RG19)
    const wonBody = {
      ...validBody,
      result: "Remportée",
      returnDate: "2026-12-15",
    };

    it("pose SPQR comme cabinet retenu d'une AO remportée quand le front ne l'envoie pas", async () => {
      const checked = await checkCreate(wonBody);

      expect(checked).toEqual({
        error: false,
        tender: { ...wonBody, winnerName: "SPQR", finalAmount: 15000 },
      });
    });

    it("accepte SPQR envoyé par le front pour une AO remportée", async () => {
      const body = { ...wonBody, winnerName: "SPQR" };

      const checked = await checkCreate(body);

      expect(checked).toEqual({
        error: false,
        tender: { ...body, finalAmount: 15000 },
      });
    });

    it("refuse un autre cabinet que SPQR pour une AO remportée", async () => {
      const checked = await checkCreate({
        ...wonBody,
        winnerName: "Cabinet Alpha",
      });

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Cabinet retenu : SPQR pour un résultat Remportée.",
      });
    });

    it("refuse un prix concurrent pour une AO remportée", async () => {
      const checked = await checkCreate({ ...wonBody, winPrice: 42000 });

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Prix concurrent gagnant : seulement pour un résultat Perdue.",
      });
    });

    it("accepte le cabinet retenu et le prix concurrent d'une AO perdue", async () => {
      const body = {
        ...validBody,
        result: "Perdue",
        returnDate: "2026-12-15",
        winPrice: 42000,
        winnerName: "Cabinet Alpha",
      };

      const checked = await checkCreate(body);

      expect(checked).toEqual({
        error: false,
        tender: { ...body, finalAmount: 15000 },
      });
    });

    it.each(["En cours", "En suspens"])(
      "refuse le cabinet retenu et le prix concurrent pour le résultat %s",
      async (result) => {
        const checked = await checkCreate({
          ...validBody,
          result,
          winPrice: 42000,
          winnerName: "Cabinet Alpha",
        });

        expect(checked).toEqual({
          error: true,
          status: 400,
          message:
            "Cabinet retenu : seulement pour un résultat Remportée ou Perdue. " +
            "Prix concurrent gagnant : seulement pour un résultat Perdue.",
        });
      },
    );
  });

  describe("RG17 : remise et montant final selon le résultat", () => {
    it("calcule le montant final d'une AO remportée avec sa remise", async () => {
      const body = {
        ...validBody,
        result: "Remportée",
        returnDate: "2026-12-15",
        discount: 10,
      };

      const checked = await checkCreate(body);

      expect(checked).toEqual({
        error: false,
        tender: { ...body, winnerName: "SPQR", finalAmount: 13500 },
      });
    });

    it("reprend le montant proposé comme montant final d'une AO perdue", async () => {
      const body = { ...validBody, result: "Perdue", returnDate: "2026-12-15" };

      const checked = await checkCreate(body);

      expect(checked).toEqual({
        error: false,
        tender: { ...body, finalAmount: 15000 },
      });
    });

    it.each([
      ["Perdue", "2026-12-15"],
      ["En cours", null],
      ["En suspens", null],
    ])("refuse une remise pour le résultat %s", async (result, returnDate) => {
      const checked = await checkCreate({
        ...validBody,
        result,
        returnDate,
        discount: 10,
      });

      expect(checked).toEqual({
        error: true,
        status: 400,
        message: "Remise : seulement pour un résultat Remportée.",
      });
    });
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

describe("tenderService.calcFinalAmount", () => {
  it.each([
    ["sans remise", 18500, null, 18500],
    ["remise nulle", 18500, 0, 18500],
    ["remise de 100 %", 18500, 100, 0],
    ["remise de 5 %", 18500, 5, 17575],
    ["remise de 10 %", 74000, 10, 66600],
    // Sans calcul en centimes, JavaScript donnerait 66.99329999999999
    ["arrondi au centime inférieur", 99.99, 33, 66.99],
    // 1000,01 × 0,875 = 875,00875
    ["arrondi au centime supérieur", 1000.01, 12.5, 875.01],
  ])("%s : %d € donnent %d €", (_label, quotePrice, discount, finalAmount) => {
    expect(calcFinalAmount(quotePrice, discount)).toBe(finalAmount);
  });
});
