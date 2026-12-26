// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { en } from "@/i18n/en";
import AdminPlanRequests from "@/pages/admin/AdminPlanRequests";
import Checkout from "@/pages/Checkout";

const h = vi.hoisted(() => ({
  toast: vi.fn(),
  upload: vi.fn(),
  insert: vi.fn(),
  rpc: vi.fn(),
  agency: null as unknown,
}));

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: h.toast }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "user-1" }, agencyId: "agency-1" }) }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ t: en, lang: "en" }) }));
vi.mock("@/components/admin/AdminLayout", () => ({ default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/components/shared/LanguageToggle", () => ({ default: () => null }));
vi.mock("@/components/shared/ThemeToggle", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    storage: { from: () => ({ upload: h.upload }) },
    rpc: h.rpc,
    from: () => ({
      insert: h.insert,
      select: () => ({
        eq: () => ({ single: async () => ({ data: h.agency, error: null }) }),
        order: async () => ({
          data: [{ id: "r1", agency_id: "agency-1", plan_name: "pro", payment_method: "cbe", proof_path: "p", status: "pending_approval", created_at: "2026-12-01", agencies: { name: "Test Agency" } }],
          error: null,
        }),
      }),
    }),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  h.agency = null;
});

afterEach(cleanup);

const approve = async () => {
  render(<AdminPlanRequests />);
  fireEvent.click((await screen.findAllByRole("button", { name: /approve/i }))[0]);
  await waitFor(() => expect(h.toast).toHaveBeenCalled());
  return h.toast.mock.calls[0][0] as { title: string; description: string };
};

describe("Approving a plan", () => {
  it("approves through the database and shows the end date", async () => {
    h.rpc.mockResolvedValue({ data: "2027-04-25T12:00:00Z", error: null });
    const toast = await approve();
    expect(h.rpc).toHaveBeenCalledWith("approve_plan_request", { _request_id: "r1" });
    expect(toast.title).toBe("Plan approved!");
    expect(toast.description).toContain("25 April 2027");
  });

  it.each([
    ["returns an error", { data: null, error: { message: "denied" } }],
    ["returns nothing", { data: null, error: null }],
  ])("does not claim success when the database %s", async (_name, result) => {
    h.rpc.mockResolvedValue(result);
    expect((await approve()).title).toBe("Plan not changed");
  });
});

const renderCheckout = (name: string, cycle: string) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/checkout", state: { plan: { name, price: "1", period: "month", cycle } } }]}>
      <Checkout />
    </MemoryRouter>,
  );

describe("Checkout", () => {
  it("uploads the proof into the user's own folder and saves the same path", async () => {
    h.upload.mockResolvedValue({ error: null });
    h.insert.mockResolvedValue({ error: null });
    const { container } = renderCheckout("Pro", "yearly");
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "proof.png", { type: "image/png" })] } });
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    await waitFor(() => expect(h.insert).toHaveBeenCalled());
    const path = h.upload.mock.calls[0][0] as string;
    expect(path).toMatch(/^user-1\/agency-1-\d+\.png$/);
    expect(h.insert.mock.calls[0][0]).toMatchObject({ proof_path: path, plan_name: "pro", billing_cycle: "yearly" });
  });

  it.each([
    ["Pro", true, /replaces the free time/],
    ["Basic", true, /keep the time you have left/],
    ["Pro", false, /keep the time you have left/],
  ])("explains what happens to the time left (%s, trial: %s)", async (name, trial, text) => {
    h.agency = { status: "approved", plan_tier: "basic", plan_is_trial: trial, plan_ends_at: new Date(Date.now() + 60 * 864e5).toISOString() };
    renderCheckout(name, "monthly");
    expect(await screen.findByText(text)).toBeTruthy();
  });
});
