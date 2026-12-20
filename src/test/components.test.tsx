// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import QueryErrorAlert from "@/components/shared/QueryErrorAlert";
import LanguageToggle from "@/components/shared/LanguageToggle";
import MobileNavDrawer from "@/components/shared/MobileNavDrawer";
import ContactAgentModal from "@/components/browse/ContactAgentModal";
import BookVisitModal from "@/components/browse/BookVisitModal";
import AdminOverview from "@/pages/admin/AdminOverview";
import Pricing from "@/pages/Pricing";
import FooterSection from "@/components/landing/FooterSection";
import AgenciesSection from "@/components/landing/AgenciesSection";
import { LanguageProvider, useLanguage, formatMessage } from "@/contexts/LanguageContext";
import { isConstrainedConnection } from "@/lib/network";

const mockToast = vi.fn();
const mockUseAuth = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mockToast }),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

vi.mock("@/lib/sendVisitNotification", () => ({
  sendVisitNotification: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/components/admin/AdminLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/contexts/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));

afterEach(() => {
  cleanup();
});

describe("QueryErrorAlert", () => {
  it("renders alert content and triggers onRetry on click", () => {
    const onRetry = vi.fn();
    render(
      <QueryErrorAlert
        title="Unable to load listings"
        message="Network timeout"
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Unable to load listings");
    expect(screen.getByRole("alert")).toHaveTextContent("Network timeout");

    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("ContactAgentModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders a sign-in link when unauthenticated", () => {
    mockUseAuth.mockReturnValue({ user: null, isPremium: false });

    render(
      <MemoryRouter initialEntries={["/property/prop-1"]}>
        <ContactAgentModal
          propertyId="prop-1"
          propertyTitle="Bole Villa"
          open={true}
          onClose={vi.fn()}
        />
      </MemoryRouter>,
    );

    const signInLink = screen.getByRole("link", { name: /sign in/i });
    expect(signInLink).toHaveAttribute("href", "/auth");
  });

  it("rejects whitespace-only name and submits trimmed inquiry when valid", async () => {
    const insertMock = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ insert: insertMock });
    mockUseAuth.mockReturnValue({
      user: { id: "user-1", email: "buyer@example.com" },
      isPremium: true,
    });
    const onClose = vi.fn();

    render(
      <MemoryRouter>
        <ContactAgentModal
          propertyId="prop-1"
          propertyTitle="Bole Villa"
          open={true}
          onClose={onClose}
        />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: /send inquiry/i }));

    expect(insertMock).not.toHaveBeenCalled();
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Please check your details", variant: "destructive" }),
    );

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "  Abebe Bikila  " } });
    fireEvent.click(screen.getByRole("button", { name: /send inquiry/i }));

    await waitFor(() => {
      expect(insertMock).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: "user-1",
          property_id: "prop-1",
          name: "Abebe Bikila",
          email: "buyer@example.com",
          is_priority: true,
        }),
      );
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("BookVisitModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects past dates and submits a pending visit request when valid", async () => {
    const selectMock = vi.fn().mockResolvedValue({ error: null, data: [{ id: "visit-1" }] });
    const insertMock = vi.fn().mockReturnValue({ select: selectMock });
    mockFrom.mockReturnValue({ insert: insertMock });
    mockUseAuth.mockReturnValue({
      user: { id: "user-1", email: "visitor@example.com" },
    });
    const onClose = vi.fn();

    render(
      <MemoryRouter>
        <BookVisitModal
          propertyId="prop-1"
          propertyTitle="Bole Villa"
          open={true}
          onClose={onClose}
        />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Sara Tadesse" } });
    fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: "+251911223344" } });
    fireEvent.change(screen.getByLabelText(/preferred date/i), { target: { value: "2020-01-01" } });
    fireEvent.click(screen.getByRole("checkbox"));
    const submitBtn = screen.getByRole("button", { name: /submit visit request/i });
    fireEvent.submit(submitBtn.closest("form")!);

    expect(insertMock).not.toHaveBeenCalled();
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Please check your details", variant: "destructive" }),
    );

    fireEvent.change(screen.getByLabelText(/preferred date/i), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /submit visit request/i }));

    await waitFor(() => {
      expect(insertMock).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: "user-1",
          property_id: "prop-1",
          name: "Sara Tadesse",
          phone: "+251911223344",
          status: "pending",
        }),
      );
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("AdminOverview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows error-retry UI on query failure instead of zero stats, then recovers on retry", async () => {
    let shouldFail = true;
    mockFrom.mockImplementation(() => ({
      select: () => {
        if (shouldFail) {
          return {
            eq: () => Promise.resolve({ count: null, error: { message: "RLS denied" } }),
            then: (resolve: (v: unknown) => void) => resolve({ count: null, error: { message: "RLS denied" } }),
          };
        }
        return {
          eq: () => Promise.resolve({ count: 5, error: null }),
          then: (resolve: (v: unknown) => void) => resolve({ count: 12, error: null }),
        };
      },
    }));

    render(<AdminOverview />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Unable to load dashboard overview");
    });
    expect(screen.queryByText("Total Users")).not.toBeInTheDocument();

    shouldFail = false;
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));

    await waitFor(() => {
      expect(screen.getByText("Total Users")).toBeInTheDocument();
    });
    expect(screen.getAllByText("12").length).toBeGreaterThan(0);
  });
});

const LanguageProbe = () => {
  const { lang, t } = useLanguage();
  return (
    <div>
      <span data-testid="lang">{lang}</span>
      <span data-testid="browse-label">{t.common.browse}</span>
      <span data-testid="formatted">{formatMessage(t.browse.resultsCount, { count: 4 })}</span>
      <LanguageToggle />
    </div>
  );
};

describe("LanguageProvider & LanguageToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = "en";
  });

  it("switches between English and Amharic, updates html lang, and persists to localStorage", () => {
    render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>,
    );

    expect(screen.getByTestId("lang")).toHaveTextContent("en");
    expect(screen.getByTestId("browse-label")).toHaveTextContent("Browse");
    expect(screen.getByTestId("formatted")).toHaveTextContent("4 properties found");

    fireEvent.click(screen.getByRole("button", { name: /switch to amharic/i }));

    expect(screen.getByTestId("lang")).toHaveTextContent("am");
    expect(screen.getByTestId("browse-label")).toHaveTextContent("ንብረቶችን ይመልከቱ");
    expect(screen.getByTestId("formatted")).toHaveTextContent("4 ንብረቶች ተገኝተዋል");
    expect(document.documentElement.lang).toBe("am");
    expect(localStorage.getItem("betview_lang")).toBe("am");
  });
});

describe("MobileNavDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows Sign In when signed out and Sign Out when signed in", () => {
    const onSignOut = vi.fn();
    mockUseAuth.mockReturnValue({ user: null, isAdmin: false, isAgency: false });

    const { rerender } = render(
      <MemoryRouter>
        <MobileNavDrawer onSignOut={onSignOut} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: /open menu/i }));
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/auth");

    mockUseAuth.mockReturnValue({ user: { id: "u1" }, isAdmin: false, isAgency: false });
    rerender(
      <MemoryRouter>
        <MobileNavDrawer onSignOut={onSignOut} />
      </MemoryRouter>,
    );

    const signOutBtn = screen.getByRole("button", { name: /sign out/i });
    expect(signOutBtn).toBeInTheDocument();
    fireEvent.click(signOutBtn);
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});

describe("BookVisitModal auth gate", () => {
  it("renders a sign-in link when unauthenticated", () => {
    mockUseAuth.mockReturnValue({ user: null });

    render(
      <MemoryRouter initialEntries={["/property/prop-2"]}>
        <BookVisitModal
          propertyId="prop-2"
          propertyTitle="Kazanchis Apartment"
          open={true}
          onClose={vi.fn()}
        />
      </MemoryRouter>,
    );

    const signInLink = screen.getByRole("link", { name: /sign in/i });
    expect(signInLink).toHaveAttribute("href", "/auth");
  });
});

describe("Pricing (2 revenue streams)", () => {
  beforeEach(() => {
    localStorage.clear();
    mockUseAuth.mockReturnValue({ user: null, isAdmin: false, isAgency: false });
  });

  it("shows SaaS agency plans and 360 scanning while omitting retired featured/buyer upsells", () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <Pricing />
        </LanguageProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: /Agency SaaS Platform Plans/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /On-Site 360° Property Scanning/i })).toBeInTheDocument();
    expect(screen.queryByText(/Featured Listing Placement/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Premium Buyer Access/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Upgrade to Premium/i)).not.toBeInTheDocument();
  });
});

describe("AgenciesSection differentiation", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("highlights 3G/4G browser access, Telebirr/CBE vs Matterport, and verified listings vs Telegram", () => {
    render(
      <LanguageProvider>
        <AgenciesSection />
      </LanguageProvider>,
    );

    expect(screen.getByText(/No App Download Required/i)).toBeInTheDocument();
    expect(screen.getAllByText(/3G\/4G/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Matterport/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Telegram/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Telebirr/i).length).toBeGreaterThan(0);
  });
});

describe("FooterSection links", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("contains zero retired or 404 routes", () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <FooterSection />
        </LanguageProvider>
      </MemoryRouter>,
    );

    const hrefs = screen.getAllByRole("link").map((el) => el.getAttribute("href") || "");
    const deadRoutes = ["/featured", "/scan-request", "/about", "/how-it-works", "/help", "/contact", "/report", "/trust"];
    for (const dead of deadRoutes) {
      expect(hrefs).not.toContain(dead);
    }
    expect(hrefs).toContain("/browse");
    expect(hrefs).toContain("/pricing");
    expect(hrefs).toContain("/privacy");
    expect(hrefs).toContain("/#booking-form");
    expect(hrefs).toContain("/#vr-demo");
  });
});

describe("isConstrainedConnection", () => {
  const origDescriptor = Object.getOwnPropertyDescriptor(navigator, "connection");

  afterEach(() => {
    if (origDescriptor) {
      Object.defineProperty(navigator, "connection", origDescriptor);
    } else {
      Reflect.deleteProperty(navigator, "connection");
    }
  });

  it("detects Save-Data and slow 2g/3g connections cleanly", () => {
    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData: true, effectiveType: "4g" },
    });
    expect(isConstrainedConnection()).toBe(true);

    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData: false, effectiveType: "3g" },
    });
    expect(isConstrainedConnection()).toBe(true);

    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData: false, effectiveType: "4g" },
    });
    expect(isConstrainedConnection()).toBe(false);
  });
});
