"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { requireAcceptedSubmission } from "@/lib/submission";
import { pitchDeckEventParams, PRODUCTION_ID, type PitchDeckEvent } from "@/lib/pitch-deck-analytics";
import { MAX_PITCH_DECK_BYTES, PITCH_DECK_SAMPLE_NAME, PITCH_DECK_SAMPLE_URL } from "@/lib/pitch-deck-preview";

const primary = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0a246b] px-5 py-3 text-sm font-bold text-white hover:bg-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const secondary = "inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0a246b] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const inputStyle = "mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600";
const panel = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-7";

type Language = "tr" | "en";

const copy = {
  tr: {
    capabilities: "Uzmanlıklarımız",
    consulting: "AI Growth Danışmanlığı",
    headline: "Yatırımcı görüşmeleri ve Demo Day öncesinde iş modelinizi nasıl anlattığınızı, müşteri kanıtlarınızı ve pazara giriş stratejinizi uzman değerlendirmesiyle güçlendirin.",
    price: "4.900 TL", priceSuffix: "+ KDV / sunum",
    timing: "15 slayta kadar · Yazılı kabulden sonra 2 iş gününde slayt notlu değerlendirme raporu (PDF)",
    apply: "Değerlendirmeye başvurun",
    eligibility: "Mevcut sunumu ve çalışan prototipi veya demosu bulunan kurucular için.",
    eligibilityReview: "Başvurular girişimin gelişim aşaması, değerlendirme kapsamına uygunluğu ve teslim kapasitesi açısından incelenir. Yalnızca onaylanan başvurularda ödeme adımı açılır.",
    packagePrice: "Paket bedeli",
    method: "İnceleme metodolojisi",
    methodTitle: "8 kriterli stratejik değerlendirme",
    methodScore: "100 puan",
    marketTitle: "Pazar ve müşteri kanıtı",
    marketBody: "Problem netliği, çözüm farklılaşması, pazar büyüklüğü ve müşteri kazanım kanıtları.",
    businessTitle: "İş modeli ve yatırımcı anlatısı",
    businessBody: "Birim ekonomi, finansal dayanıklılık, kurucu-pazar uyumu ve sunum anlatısı.",
    methodCaption: "Girişiminizin aşamasına uygun, slayt ve kanıt temelli puanlama.",
    deliverables: "Değerlendirme kapsamında neler sunuyoruz?",
    cards: [
      ["3 öncelikli iyileştirme", "Mevcut sunumunuz için slayt bazında gerekçelendirilmiş revizyon önerileri ve uygulanabilir bir öncelik sırası."],
      ["3 kritik yatırımcı sorusu", "Yatırımcı veya jürinin sorgulayabileceği iş varsayımları ve güçlendirilmesi gereken kanıtlar."],
      ["7 günlük müşteri doğrulama planı", "Hedef alıcı, teklif, test yöntemi ve başarı ölçütü belirlenmiş bir müşteri doğrulama deneyi."],
    ],
    session: "30 dakikalık birebir uygulama danışmanlığı",
    sessionBody: "Yazılı değerlendirme teslim edildikten sonra, pakete dahil olan tek bir 30 dakikalık görüşmede öncelikli önerileri ve müşteri doğrulama planınızı birlikte ele alırız.",
    reviewer: "ThumbsAd® Kurucusu | Growth Facilitator ve GTM stratejisti",
    scopeNote: "Hizmet mevcut sunumun stratejik değerlendirmesini kapsar; sıfırdan sunum yazımı veya tasarımı, yatırımcı tanıştırması ve sunum revizyonu dahil değildir. Yatırım veya satış sonucu garanti edilmez.",
    formTitle: "Girişiminiz ve sunumunuz hakkında",
    preview: "Önizleme · Kurgusal verilerle test",
    formNote: "Örnek brief’i ve PDF’yi kullanarak sunucu doğrulamasını dene. Önizlemede başvuru veya dosya saklanmaz.",
    name: "Kurucunun adı ve soyadı", startup: "Girişim veya ürün adı", email: "Örnek e-posta", stage: "Girişiminizin aşaması", other: "Diğer aşama",
    select: "Lütfen seçin", audience: "Sunumu kime yapacaksınız?", demoDay: "Demo Day / yarışma jürisi", investor: "Yatırımcı görüşmesi", date: "Planlanan sunum tarihi",
    demo: "Çalışan demo veya prototip bağlantısı", demoHint: "İncelenebilir bir HTTPS bağlantısı paylaşın. Erişim parolası veya gizli bilgileri eklemeyin.",
    hypothesis: "Hedef müşteriniz kim ve hangi sorunu çözüyorsunuz?", hypothesisHint: "İlk hedef müşteri segmentinizi, müşterinin karşılaştığı somut sorunu ve varsa mevcut talep veya ödeme kanıtınızı kısaca açıklayın (en fazla 500 karakter).",
    hypothesisPlaceholder: "Hedef müşteri: …\nÇözdüğümüz sorun: …\nMevcut müşteri / ödeme kanıtı (varsa): …",
    deck: "Örnek PDF", deckHint: "Güncel sunumunuzu paylaşın. En fazla 15 slayt, 3,5 MB ve okunabilir PDF formatı.",
    fill: "Örnek brief ve PDF’yi ekle", send: "Örnek başvuruyu doğrula", pending: "Doğrulanıyor…",
    fileMissing: "Örnek PDF’yi ekle.", rejected: "Örnek brief’i ve verilen PDF’yi kullanıp tekrar dene.",
    accepted: "Örnek başvuru sunucuda doğrulandı.",
    acceptedDetail: "Bu önizleme başvuru kaydı veya tahsilat oluşturmaz.",
    order: "Paket özeti", payment: "PayTR ile öde",
    paymentNote: "Ödeme, başvurunun uygunluğu onaylandıktan sonra açılır.",
    paymentCheck: "Ödeme durumunu kontrol et", paymentChecking: "Kontrol ediliyor…",
    paymentWaiting: "Bu referans için ödeme henüz açılmadı. Referansını kontrol edip daha sonra tekrar dene.",
    paymentUnavailable: "Ödeme durumu kontrol edilemedi. Başvuru referansını kontrol edip tekrar dene.",
    checkoutTotal: "5.880 TL (KDV dahil)", checkoutQuantity: "PayTR ekranında adedi 1 olarak bırak.",
    checkoutDemo: "Test ödeme adımını aç", checkoutDemoNote: "Bu adımda tahsilat yapılmaz.",
    metrics: "GA4 önizleme kontrolü", optional: "Ayrı test akışına veri gönder",
    localMetrics: "Olaylar bu önizlemede test amaçlı görüntüleniyor. Üretim GA4 akışı kapalı.",
    connectedMetrics: "Test akışı aktif. Yeni olaylar GA4 DebugView’a gönderilir.",
    qaNote: "Örnek brief ve PDF ile doğrulama yap. Test kaydı ayrı QA klasörüne yazılır.",
    liveNote: "Başvurunuzu değerlendirebilmemiz için aşağıdaki bilgileri doldurun. Uygunluk ve teslim kapasitesi kontrol edilir; onay sonrasında ödeme adımı açılır. Başvuru sırasında ödeme alınmaz.",
    liveEmail: "İletişim e-posta adresi", liveDeck: "Güncel pitch deck (PDF)", liveSend: "Başvuruyu gönderin",
    liveMissing: "PDF dosyanızı ekleyin.", liveRejected: "Bilgilerinizi ve PDF’nizi kontrol ederek tekrar deneyin. Başvurunuz henüz kaydedilmedi.",
    liveAccepted: "Başvurunuz kaydedildi.", liveAcceptedDetail: "Uygunluk değerlendirmesinin ardından e-posta adresinize dönüş yapılır.",
    qaSaved: "Kurgusal brief ve PDF ayrı QA klasörüne kaydedildi.", receipt: "Başvuru referansı",
    privacy: "Başvuruya ilişkin veri koruma ve gizlilik açıklamasını okudum.", privacyLink: "Veri Koruma ve Gizlilik",
    deckLimit: "PDF’nin okunabilir ve en fazla 15 slayt olduğunu onaylıyorum.",
    intakeClosed: "Başvuru formu henüz açık değil.", intakeStatus: "Başvuru durumu",
    analytics: "İsteğe bağlı kullanım ölçümü", analyticsEnable: "Bu sayfadaki etkileşimlerin ölçülmesine izin ver", analyticsActive: "Bu sayfada kullanım ölçümü etkin.",
  },
  en: {
    capabilities: "Capabilities",
    consulting: "AI Growth Consulting",
    headline: "Strengthen your investor narrative, market evidence and go-to-market strategy with an expert review before your next investor meeting or Demo Day.",
    price: "TRY 4,900", priceSuffix: "+ VAT / deck",
    timing: "Up to 15 slides · Detailed annotated PDF within 2 business days of written acceptance",
    apply: "Apply for an expert review",
    eligibility: "For founders with an existing pitch deck and a working prototype or demo.",
    eligibilityReview: "Applications are reviewed based on startup stage, fit with the assessment scope and delivery capacity. Payment opens only for approved applications.",
    packagePrice: "Package fee",
    method: "Review methodology",
    methodTitle: "Eight-criteria strategic assessment",
    methodScore: "100 points",
    marketTitle: "Market and customer evidence",
    marketBody: "Problem clarity, solution differentiation, market sizing and traction.",
    businessTitle: "Business model and investor narrative",
    businessBody: "Unit economics, financial resilience, founder-market fit and storytelling.",
    methodCaption: "Stage-appropriate, slide-level scoring grounded in the evidence provided.",
    deliverables: "What the review includes",
    cards: [
      ["3 priority improvements", "Actionable, slide-specific recommendations with a rationale and a clear order of priority."],
      ["3 critical investor questions", "Identify the assumptions and evidence an investor or Demo Day jury is likely to challenge."],
      ["7-day customer validation plan", "One practical customer test with a target buyer, offer, method and success criteria."],
    ],
    session: "30-minute one-to-one implementation consultation",
    sessionBody: "After delivery of the written assessment, we will walk through the priorities and your customer validation plan in one 30-minute session included in the package.",
    reviewer: "Founder of ThumbsAd® | Growth Facilitator & GTM strategist",
    scopeNote: "This is a strategic assessment of an existing deck. Deck creation or redesign, investor introductions and deck revisions are not included. Funding and sales outcomes are not guaranteed.",
    formTitle: "Tell us about your startup and pitch",
    preview: "Preview · Fictional test data",
    formNote: "Use the sample brief and PDF to test server validation. The preview does not store applications or files.",
    name: "Founder’s full name", startup: "Startup or product name", email: "Sample email", stage: "Current startup stage", other: "Other stage",
    select: "Please select", audience: "Who will you pitch to?", demoDay: "Demo Day / competition jury", investor: "Investor meeting", date: "Planned pitch date",
    demo: "Working demo or prototype URL", demoHint: "Share an accessible HTTPS link. Please do not include passwords or confidential credentials.",
    hypothesis: "Who is your target customer and what problem are you solving?", hypothesisHint: "Briefly describe your first customer segment, the specific problem they face and any evidence of demand or payment (up to 500 characters).",
    hypothesisPlaceholder: "Target customer: …\nProblem we solve: …\nEvidence of demand or payment (if available): …",
    deck: "Sample PDF", deckHint: "Upload your current deck as a readable PDF: up to 15 slides and 3.5 MB.",
    fill: "Load the sample brief and PDF", send: "Validate sample application", pending: "Validating…",
    fileMissing: "Add the sample PDF.", rejected: "Try again with the supplied brief and PDF.",
    accepted: "The server validated the sample application.",
    acceptedDetail: "This preview does not create a stored application or a payment.",
    order: "Package summary", payment: "Pay with PayTR",
    paymentNote: "Payment opens after your application is approved.",
    paymentCheck: "Check payment status", paymentChecking: "Checking…",
    paymentWaiting: "Payment is pending for this reference. Check your reference and try again later.",
    paymentUnavailable: "We couldn’t check payment status. Check your application reference and try again.",
    checkoutTotal: "TRY 5,880 (VAT included)", checkoutQuantity: "Keep the quantity set to 1 at PayTR checkout.",
    checkoutDemo: "Open test checkout", checkoutDemoNote: "This test does not charge a payment.",
    metrics: "GA4 preview check", optional: "Send events to the separate test stream",
    localMetrics: "This preview displays test events locally. The production GA4 stream is disabled.",
    connectedMetrics: "The test stream is active. New events are sent to GA4 DebugView.",
    qaNote: "Use the sample brief and PDF. The test submission is saved in a separate QA folder.",
    liveNote: "Complete the details below so we can assess your application. We review eligibility and delivery capacity before opening payment. No payment is collected at application.",
    liveEmail: "Contact email address", liveDeck: "Current pitch deck (PDF)", liveSend: "Submit application",
    liveMissing: "Add your PDF.", liveRejected: "Check your details and PDF, then try again. The application has not been saved yet.",
    liveAccepted: "Your application was saved.", liveAcceptedDetail: "We’ll contact you by email after the eligibility review.",
    qaSaved: "The fictional brief and PDF were saved in the separate QA folder.", receipt: "Application reference",
    privacy: "I have read the data protection and privacy information for my application.", privacyLink: "Data Protection and Privacy",
    deckLimit: "I confirm that the PDF is readable and contains no more than 15 slides.",
    intakeClosed: "Applications are not open yet.", intakeStatus: "Application status",
    analytics: "Optional usage measurement", analyticsEnable: "Allow measurement of interactions on this page", analyticsActive: "Usage measurement is enabled on this page.",
  },
} as const;

type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
type Feedback = "accepted" | "error" | "missing" | null;

export default function PitchDeckReview({ language, preview, storageReady, paymentEnabled, measurementId }: {
  language: Language; preview: boolean; storageReady: boolean; paymentEnabled: boolean; measurementId?: string;
}) {
  const t = copy[language];
  const canApply = preview || storageReady;
  const [events, setEvents] = useState<PitchDeckEvent[]>([]);
  const [testStream, setTestStream] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [receipt, setReceipt] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentURL, setPaymentURL] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"waiting" | "unavailable" | null>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const submissionId = useRef("");
  const once = useRef(new Set<PitchDeckEvent>());
  const sentOnce = useRef(new Set<PitchDeckEvent>());
  const enabled = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  const checking = useRef(false);

  function track(event: PitchDeckEvent, single = false) {
    if (single && once.current.has(event)) return;
    if (single) once.current.add(event);
    const params = pitchDeckEventParams(event, language, preview);
    const target = window as TagWindow;
    if (!preview) {
      if (enabled.current) target.gtag?.("event", event, { ...params, send_to: PRODUCTION_ID });
      return;
    }
    target.dataLayer ??= [];
    target.dataLayer.push({ event: "pitch_deck_preview", preview_event: event, ...params });
    setEvents(previous => [...previous, event]);
    if (enabled.current && measurementId) {
      if (single) sentOnce.current.add(event);
      target.gtag?.("event", event, { ...params, send_to: measurementId });
    }
  }

  useEffect(() => {
    if (!preview || once.current.has("view_item")) return;
    once.current.add("view_item");
    const target = window as TagWindow;
    target.dataLayer ??= [];
    target.dataLayer.push({ event: "pitch_deck_preview", preview_event: "view_item", ...pitchDeckEventParams("view_item", language) });
    // The initial view is separate from interaction events, including under React Strict Mode.
  }, [language, preview]);

  function connectTestStream() {
    if (!measurementId || enabled.current) return;
    const target = window as TagWindow;
    target.dataLayer ??= [];
    target.gtag ??= function () {
      // eslint-disable-next-line prefer-rest-params
      target.dataLayer?.push(arguments);
    };
    target.gtag("js", new Date());
    target.gtag("config", measurementId, { send_page_view: false });
    const loader = document.createElement("script");
    loader.async = true;
    loader.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(loader);
    enabled.current = true;
    setTestStream(true);
    if (!sentOnce.current.has("view_item")) {
      sentOnce.current.add("view_item");
      target.gtag("event", "view_item", { ...pitchDeckEventParams("view_item", language), send_to: measurementId });
    }
  }

  function enableLiveMeasurement() {
    if (preview || enabled.current) return;
    enabled.current = true;
    setTestStream(true);
    track("view_item", true);
  }

  async function checkPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentEnabled || checking.current) return;
    checking.current = true;
    setCheckingPayment(true);
    setPaymentURL("");
    setPaymentStatus(null);
    try {
      const response = await fetch("/api/pitch-deck-review/payment-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: paymentReference.trim().toLowerCase() }),
      });
      if (!response.ok) throw new Error("PAYMENT_STATUS_UNAVAILABLE");
      const result = await response.json();
      if (result.approved === true && typeof result.url === "string") setPaymentURL(result.url);
      else setPaymentStatus("waiting");
    } catch {
      setPaymentStatus("unavailable");
    } finally {
      checking.current = false;
      setCheckingPayment(false);
    }
  }

  async function loadSample() {
    if (!form.current || loadingSample || sending.current) return;
    setLoadingSample(true);
    setFeedback(null);
    try {
      const response = await fetch(PITCH_DECK_SAMPLE_URL);
      if (!response.ok) throw new Error("Sample unavailable");
      const sampleFile = new File([await response.blob()], PITCH_DECK_SAMPLE_NAME, { type: "application/pdf" });
      if (!form.current) return;
      const values = {
        name: language === "tr" ? "Örnek Kurucu" : "Sample Founder",
        startup: "SlotFill", email: "founder@example.com", stage: "pre-seed",
        audience: "demo-day", pitchDate: "2027-01-22", demo: "https://example.com/demo",
        hypothesis: language === "tr" ? "Salon sahipleri ücretli pilot için ödeme yapar." : "Salon owners will pay for a pilot.",
      };
      for (const [key, value] of Object.entries(values)) {
        const field = form.current.elements.namedItem(key);
        if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) field.value = value;
      }
      setFile(sampleFile);
      track("application_start", true);
    } catch {
      setFeedback("error");
    } finally {
      setLoadingSample(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || feedback === "accepted") return;
    setFeedback(null);
    if (!file || file.size > MAX_PITCH_DECK_BYTES) {
      setFeedback("missing");
      return;
    }
    sending.current = true;
    setPending(true);
    try {
      const data = new FormData(event.currentTarget);
      data.set("deck", file);
      data.set("language", language);
      if (!submissionId.current) submissionId.current = crypto.randomUUID();
      data.set("submissionId", submissionId.current);
      const response = await fetch("/api/pitch-deck-review", { method: "POST", body: data });
      await requireAcceptedSubmission(response.clone());
      const result = await response.json();
      const stored = result.stored === true && result.id === submissionId.current;
      if (storageReady && !stored) throw new Error("INTAKE_RECORD_MISSING");
      if (stored) {
        setReceipt(result.id);
        if (!checking.current) {
          setPaymentReference(result.id);
          setPaymentURL("");
          setPaymentStatus(null);
        }
      }
      setFeedback("accepted");
      track("generate_lead", true);
    } catch {
      setFeedback("error");
      track("application_error");
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <div className="bg-white text-slate-900">
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-14 sm:px-8 md:pt-20">
        <nav aria-label={t.capabilities} className="mb-7 flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <Link href={language === "tr" ? "/capabilities" : "/en/capabilities"} className="hover:underline">{t.capabilities}</Link>
          <span aria-hidden="true">/</span><strong className="text-[#0a246b]">{t.consulting}</strong>
        </nav>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-7xl">
              Pitch Deck <span className="block text-[#0a246b]">&amp; GTM Review</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">{t.headline}</p>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600">{t.eligibility}</p>
            <p className="mt-2 text-sm text-slate-600">{t.timing}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a href="#application" className={primary} onClick={() => track("pitch_review_cta_click")}>{canApply ? t.apply : t.intakeStatus}</a>
            </div>
          </div>
          <figure className="rounded-3xl border border-blue-100 bg-[#eaf1fc] p-4 sm:p-6">
            <div className={panel}>
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-4">
                <div><p className="text-xs font-bold uppercase tracking-wider text-[#0a246b]">{t.method}</p><p className="mt-2 text-2xl font-bold">{t.methodTitle}</p></div>
                <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-[#0a246b]">{t.methodScore}</p>
              </div>
              <div className="mt-4 rounded-lg border-l-4 border-blue-500 bg-blue-50 p-3"><p className="text-xs font-bold uppercase text-[#0a246b]">{t.marketTitle}</p><p className="mt-1 text-sm font-semibold">{t.marketBody}</p></div>
              <div className="mt-3 rounded-lg bg-slate-50 p-3"><p className="text-xs font-bold uppercase text-[#0a246b]">{t.businessTitle}</p><p className="mt-1 text-sm text-slate-700">{t.businessBody}</p></div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-slate-600">{t.methodCaption}</figcaption>
          </figure>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">{t.deliverables}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {t.cards.map(([title, body]) => <div className={panel} key={title}><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p></div>)}
          </div>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-5 rounded-2xl border border-blue-100 bg-white p-5 sm:p-7">
            <div className="max-w-2xl"><h3 className="text-lg font-bold text-[#0a246b]">{t.session}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{t.sessionBody}</p></div>
            <div><p className="font-bold">Deniz Tekbaş</p><p className="mt-1 text-sm text-slate-600">{t.reviewer}</p></div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-600">{t.scopeNote}</p>
        </div>
      </section>

      <section id="application" className="mx-auto max-w-6xl scroll-mt-44 px-5 py-10 sm:px-8">
        <h2 className="text-3xl font-bold tracking-tight">{canApply ? t.apply : t.intakeStatus}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{t.eligibilityReview}</p>
        <div className={`${panel} mt-5`}>
          <p className="text-sm font-semibold text-slate-600">{t.packagePrice}</p>
          <p className="mt-1 text-xl font-bold text-[#0a246b]">{t.price} <span className="text-sm">{t.priceSuffix}</span></p>
          <p className="mt-1 text-sm text-slate-600">{t.checkoutTotal}</p>
        </div>
        {preview && <p className="mt-2 text-sm font-semibold text-[#0a246b]">{t.preview}</p>}
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
          {canApply ? <form ref={form} onChange={() => track("application_start", true)} onSubmit={submit} className={panel}>
            <h3 className="text-lg font-bold">{t.formTitle}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{preview ? (storageReady ? t.qaNote : t.formNote) : t.liveNote}</p>
            <fieldset disabled={pending || loadingSample || feedback === "accepted"} className="mt-4 min-w-0">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold">{t.name}<input className={inputStyle} name="name" autoComplete="name" maxLength={100} required /></label>
                <label className="text-sm font-semibold">{t.startup}<input className={inputStyle} name="startup" autoComplete="organization" maxLength={100} required /></label>
                <label className="text-sm font-semibold">{preview ? t.email : t.liveEmail}<input className={inputStyle} name="email" type="email" autoComplete="email" placeholder="founder@example.com" maxLength={180} required /></label>
                <label className="text-sm font-semibold">{t.stage}<select className={inputStyle} name="stage" required defaultValue=""><option value="">{t.select}</option><option value="pre-seed">Pre-seed</option><option value="seed">Seed</option><option value="other">{t.other}</option></select></label>
                <label className="text-sm font-semibold">{t.audience}<select className={inputStyle} name="audience" required defaultValue=""><option value="">{t.select}</option><option value="demo-day">{t.demoDay}</option><option value="investor">{t.investor}</option></select></label>
                <label className="text-sm font-semibold">{t.date}<input className={inputStyle} name="pitchDate" type="date" required /></label>
                <label className="text-sm font-semibold sm:col-span-2"><span id="pitch-demo-label">{t.demo}</span><input className={inputStyle} name="demo" type="url" placeholder="https://example.com/demo" aria-labelledby="pitch-demo-label" aria-describedby="pitch-demo-hint" maxLength={250} required /><span id="pitch-demo-hint" className="mt-1 block text-xs font-normal leading-relaxed text-slate-600">{t.demoHint}</span></label>
                <label className="text-sm font-semibold sm:col-span-2"><span id="pitch-hypothesis-label">{t.hypothesis}</span><textarea className={inputStyle} name="hypothesis" aria-labelledby="pitch-hypothesis-label" aria-describedby="pitch-hypothesis-hint" placeholder={t.hypothesisPlaceholder} maxLength={500} rows={4} required /><span id="pitch-hypothesis-hint" className="mt-1 block text-xs font-normal leading-relaxed text-slate-600">{t.hypothesisHint}</span></label>
              </div>
              <label className="mt-4 block rounded-xl border border-dashed border-blue-300 bg-blue-50/50 p-3 text-sm font-semibold">
                <span id="pitch-deck-label">{preview ? t.deck : t.liveDeck}</span>
                <span id="pitch-deck-hint" className="mt-1 block text-xs font-normal leading-relaxed text-slate-600">{t.deckHint}</span>
                <input className="mt-2 block w-full text-sm text-slate-700 file:me-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-blue-100 file:px-3 file:py-1.5 file:font-semibold file:text-[#0a246b]" type="file" accept="application/pdf,.pdf" aria-labelledby="pitch-deck-label" aria-describedby="pitch-deck-hint" onChange={event => setFile(event.target.files?.[0] ?? null)} />
                {file && <span className="mt-2 block break-all text-xs font-normal">{file.name}</span>}
              </label>
              {!preview && <div className="mt-4 space-y-2 text-sm text-slate-700">
                <label className="flex items-start gap-2"><input className="mt-1" name="deckLimit" type="checkbox" required />{t.deckLimit}</label>
                <label className="flex items-start gap-2"><input className="mt-1" name="privacyAcknowledged" type="checkbox" required />{t.privacy}</label>
                <Link href={language === "tr" ? "/policies/data-protection-privacy" : "/en/policies/data-protection-privacy"} target="_blank" rel="noreferrer" className="block pl-5 text-[#0a246b] underline">{t.privacyLink}</Link>
              </div>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="submit" className={primary}>{pending ? t.pending : preview ? t.send : t.liveSend}</button>
                {preview && <button type="button" onClick={loadSample} className={secondary}>{t.fill}</button>}
              </div>
            </fieldset>
            {feedback && <div role={feedback === "accepted" ? "status" : "alert"} className={`mt-4 rounded-xl p-3 text-sm ${feedback === "accepted" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
              {feedback === "accepted" ? <>
                <strong>{preview ? t.accepted : t.liveAccepted}</strong>
                <p className="mt-1">{preview ? (receipt ? t.qaSaved : t.acceptedDetail) : t.liveAcceptedDetail}</p>
                {receipt && <p className="mt-1 break-all">{t.receipt} <code>{receipt}</code></p>}
              </> : feedback === "missing" ? (preview ? t.fileMissing : t.liveMissing) : (preview ? t.rejected : t.liveRejected)}
            </div>}
          </form> : <p className={panel}>{t.intakeClosed}</p>}
          <aside id="payment" className={`${panel} scroll-mt-24`}>
            <h3 className="text-lg font-bold">{t.order}</h3>
            <p className="mt-2 text-sm text-slate-600">{t.timing}</p>
            <p className="mt-2 text-sm font-semibold">{t.session}</p>
            <p className="mt-5 text-sm leading-relaxed text-slate-600">{t.paymentNote}</p>
            {paymentEnabled && <form onSubmit={checkPayment} className="mt-3 space-y-2">
              <label className="block text-sm font-semibold">
                {t.receipt}
                <input type="text" value={paymentReference} required maxLength={42} disabled={checkingPayment}
                  autoCapitalize="none" spellCheck={false} autoComplete="off" className={inputStyle}
                  onChange={event => {
                    setPaymentReference(event.target.value);
                    setPaymentURL("");
                    setPaymentStatus(null);
                  }} />
              </label>
              <button type="submit" disabled={checkingPayment} className={`${secondary} w-full disabled:opacity-60`}>
                {checkingPayment ? t.paymentChecking : t.paymentCheck}
              </button>
            </form>}
            <div className="mt-3" aria-live="polite">
              {paymentStatus && <p className="mb-3 text-sm text-slate-700">{paymentStatus === "waiting" ? t.paymentWaiting : t.paymentUnavailable}</p>}
              {paymentURL ? <>
                <a className={`${primary} w-full gap-1.5`} href={paymentURL} target={preview ? undefined : "_blank"}
                  rel="noopener noreferrer" referrerPolicy="no-referrer" onClick={() => track("begin_checkout")}>
                  {preview ? t.checkoutDemo : <>{t.payment} <span>· {t.checkoutTotal}</span></>}
                </a>
                <p className="mt-2 text-xs text-slate-600">{preview ? t.checkoutDemoNote : t.checkoutQuantity}</p>
              </> : <button type="button" disabled className="min-h-11 w-full cursor-not-allowed rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-500">{t.payment}</button>}
            </div>
          </aside>
        </div>
        {preview ? <details className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <summary className="cursor-pointer font-semibold text-[#0a246b]">{t.metrics}</summary>
          <p className="mt-2 text-slate-600">{testStream ? t.connectedMetrics : t.localMetrics}</p>
          {measurementId && !testStream && <button type="button" onClick={connectTestStream} className={`${secondary} mt-3`}>{t.optional}</button>}
          <ul className="mt-2 flex flex-wrap gap-2 font-mono text-xs" aria-live="polite">
            {["view_item", ...events].map((event, index) => <li key={`${event}-${index}`} className="rounded bg-white px-2 py-1">{event}</li>)}
          </ul>
        </details> : <details className="mt-5 text-sm">
          <summary className="cursor-pointer text-slate-600">{t.analytics}</summary>
          {testStream ? <p className="mt-2 text-slate-600">{t.analyticsActive}</p>
            : <button type="button" onClick={enableLiveMeasurement} className={`${secondary} mt-2`}>{t.analyticsEnable}</button>}
        </details>}
      </section>
    </div>
  );
}
