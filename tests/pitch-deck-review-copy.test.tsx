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
  it.each([
    ["tr", "Paket bedeli", "5.880 TL (KDV dahil)", "Yalnızca onaylanan başvurularda ödeme adımı açılır."],
    ["en", "Package fee", "TRY 5,880 (VAT included)", "Payment opens only for approved applications."],
  ] as const)("shows the fee after the review scope and before the application fields (%s)", (language, fee, total, approval) => {
    const view = render(<PitchDeckReview language={language} preview={false} storageReady paymentEnabled />);
    const hero = view.container.querySelector("section:first-child")!;
    const application = view.container.querySelector("#application")!;
    const feeLabel = view.getByText(fee);
    const grossTotal = view.getByText(total);
    const firstField = application.querySelector('input[name="name"]')!;
    expect(hero.contains(feeLabel)).toBe(false);
    expect(hero.contains(grossTotal)).toBe(false);
    expect(application.contains(feeLabel)).toBe(true);
    expect(grossTotal.compareDocumentPosition(firstField) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(view.getByText((_content, element) => element?.tagName === "P" && (element.textContent ?? "").includes(approval))).toBeTruthy();
  });
  it.each([
    ["tr", "Hedef müşteriniz kim ve hangi sorunu çözüyorsunuz?", "Çalışan demo veya prototip bağlantısı", "Güncel pitch deck (PDF)"],
    ["en", "Who is your target customer and what problem are you solving?", "Working demo or prototype URL", "Current pitch deck (PDF)"],
  ] as const)("clarifies the application questions without changing intake field names (%s)", (language, question, demoLabel, deckLabel) => {
    const view = render(<PitchDeckReview language={language} preview={false} storageReady paymentEnabled />);
    const hypothesis = view.getByRole("textbox", { name: question }) as HTMLTextAreaElement;
    expect(hypothesis.name).toBe("hypothesis");
    expect(hypothesis.maxLength).toBe(500);
    expect(hypothesis.required).toBe(true);
    expect(hypothesis.getAttribute("aria-describedby")).toBe("pitch-hypothesis-hint");
    expect((view.getByRole("textbox", { name: demoLabel }) as HTMLInputElement).name).toBe("demo");
    const deck = view.getByLabelText(deckLabel) as HTMLInputElement;
    expect(deck.accept).toBe("application/pdf,.pdf");
    expect(view.container.querySelector('input[name="pitchDate"]')).toBeTruthy();
    expect(view.container.querySelector('select[name="stage"] option[value="pre-seed"]')).toBeTruthy();
    expect(view.container.querySelector('select[name="audience"] option[value="investor"]')).toBeTruthy();
  });
  it("keeps the sample data helper in the preview for internal QA", () => {
    const view = render(<PitchDeckReview language="en" preview storageReady={false} paymentEnabled={false} />);
    expect(view.getByRole("button", { name: "Load the sample brief and PDF" })).toBeTruthy();
    expect(view.queryByRole("link", { name: "View a sample report" })).toBeNull();
  });
});
