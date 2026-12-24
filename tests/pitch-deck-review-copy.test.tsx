import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PitchDeckReview from "@/components/PitchDeckReview";

afterEach(cleanup);

describe("Pitch Deck Review public presentation", () => {
  it.each([
    { language: "tr" as const, method: "8 kriterli stratejik değerlendirme", cta: "Değerlendirmeye başvurun", sample: "Örnek raporu gör", payment: "PayTR ile öde", apply: "Başvuruyu gönderin" },
    { language: "en" as const, method: "Eight-criteria strategic assessment", cta: "Apply for an expert review", sample: "View a sample report", payment: "Pay with PayTR", apply: "Submit application" },
  ])("displays the expert review methodology and preserves the application/payment gates ($language)", ({ language, method, cta, sample, payment, apply }) => {
    const view = render(<PitchDeckReview language={language} preview={false} storageReady paymentEnabled />);
    expect(view.getByText(method)).toBeTruthy();
    expect(view.getByRole("link", { name: cta }).getAttribute("href")).toBe("#application");
    expect(view.queryByText(sample)).toBeNull();
    expect(view.queryByText("SlotFill")).toBeNull();
    expect(view.container.querySelector('a[href="/api/pitch-deck-review/sample"]')).toBeNull();
    expect(view.getByRole("button", { name: apply })).toBeTruthy();
    expect((view.getByRole("button", { name: payment }) as HTMLButtonElement).disabled).toBe(true);
    expect(view.container.querySelector('input[name="deckLimit"]')).toBeTruthy();
    expect(view.container.querySelector('input[name="privacyAcknowledged"]')).toBeTruthy();
  });
  it("keeps the sample data helper in the preview for internal QA", () => {
    const view = render(<PitchDeckReview language="en" preview storageReady={false} paymentEnabled={false} />);
    expect(view.getByRole("button", { name: "Load the sample brief and PDF" })).toBeTruthy();
    expect(view.queryByRole("link", { name: "View a sample report" })).toBeNull();
  });
});
