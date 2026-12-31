import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosResponse } from "axios";
import LoginForm from "@/components/loginForm/LoginForm";
import { login } from "@/services/authService";

// Navigation de Next.js simulée : le routeur pour vérifier la redirection,
// les paramètres de l'URL pour le cas /?session=expired.
const mockPush = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams,
}));

// Appel à l'API simulé : chaque test choisit la réponse de login()
jest.mock("@/services/authService");
const mockedLogin = jest.mocked(login);

// useMutation a besoin d'un QueryClient ; un nouveau par test, pour ne rien partager entre les tests
function renderLoginForm() {
  const queryClient = new QueryClient();

  render(
    <QueryClientProvider client={queryClient}>
      <LoginForm />
    </QueryClientProvider>,
  );
}

// Saisit l'email et le mot de passe, puis clique sur « Se connecter »
async function submitLoginForm(
  user: ReturnType<typeof userEvent.setup>,
  email: string,
  password: string,
) {
  await user.type(screen.getByLabelText("Adresse e-mail"), email);
  await user.type(screen.getByLabelText("Mot de passe"), password);
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = new URLSearchParams();
  });

  it("affiche les champs et le bouton, sans message d'erreur", () => {
    renderLoginForm();

    expect(screen.getByLabelText("Adresse e-mail")).toBeInTheDocument();
    expect(screen.getByLabelText("Mot de passe")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Se connecter" })).toBeEnabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("envoie l'email et le mot de passe, puis va au tableau de bord", async () => {
    const user = userEvent.setup();
    mockedLogin.mockResolvedValue({
      id: 1,
      name: "Consultant",
      role: "consultant",
    });
    renderLoginForm();

    await submitLoginForm(user, "consultant@example.com", "motdepasse");

    expect(mockedLogin).toHaveBeenCalledWith({
      email: "consultant@example.com",
      password: "motdepasse",
    });
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("affiche le message de l'API quand la connexion est refusée", async () => {
    const user = userEvent.setup();
    // Réponse 401 de POST /api/auth/login, telle qu'axios la rejette
    const apiResponse = {
      status: 401,
      data: { message: "Email ou mot de passe incorrect." },
    } as AxiosResponse;
    mockedLogin.mockRejectedValue(
      new AxiosError(
        "Request failed with status code 401",
        AxiosError.ERR_BAD_REQUEST,
        undefined,
        undefined,
        apiResponse,
      ),
    );
    renderLoginForm();

    await submitLoginForm(user, "consultant@example.com", "mauvais");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email ou mot de passe incorrect.",
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("affiche un message générique quand l'API ne répond pas", async () => {
    const user = userEvent.setup();
    // Serveur arrêté ou réseau coupé : axios rejette sans réponse
    mockedLogin.mockRejectedValue(
      new AxiosError("Network Error", AxiosError.ERR_NETWORK),
    );
    renderLoginForm();

    await submitLoginForm(user, "consultant@example.com", "motdepasse");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Connexion impossible pour le moment. Réessayez plus tard.",
    );
  });

  it("affiche « Session expirée ou invalide. » après une redirection /?session=expired", () => {
    mockSearchParams = new URLSearchParams("session=expired");
    renderLoginForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Session expirée ou invalide.",
    );
  });

  it("désactive le bouton pendant l'envoi", async () => {
    const user = userEvent.setup();
    // Requête qui ne se termine jamais : la mutation reste en cours
    mockedLogin.mockReturnValue(new Promise(() => {}));
    renderLoginForm();

    await submitLoginForm(user, "consultant@example.com", "motdepasse");

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Se connecter" }),
      ).toBeDisabled();
    });
  });
});
