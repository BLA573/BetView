import { useState } from "react";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { Check, Loader2 } from "lucide-react";

const schema = z.object({
  agencyName: z.string().trim().min(1, "Agency name is required").max(100),
  contactPerson: z.string().trim().min(1, "Contact person is required").max(100),
  phone: z
    .string()
    .trim()
    .min(7, "Valid phone number required")
    .max(20)
    .regex(/^[+]?[-\d\s()]{7,20}$/, "Phone number format is invalid"),
  email: z.string().trim().email("Valid email required").max(255),
  listings: z.string().min(1, "Please select an option"),
});

type FormData = z.infer<typeof schema>;
type Errors = Partial<Record<keyof FormData, string>>;

const EMAIL_RECIPIENT = "info@betview.et";

const BookingForm = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [form, setForm] = useState<FormData>({
    agencyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    listings: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendBookingEmail = async (payload: FormData) => {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      throw new Error("Email service is not configured. Missing EmailJS environment variables.");
    }

    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: EMAIL_RECIPIENT,
          name: payload.contactPerson,
          email: payload.email,
          phone: payload.phone,
          agency_name: payload.agencyName,
          active_listings: payload.listings,
          message: `Demo request from ${payload.contactPerson} (${payload.email}, ${payload.phone}) for agency "${payload.agencyName}" with ${payload.listings} listings.`,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Failed to send email.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const result = schema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Errors = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0] as keyof FormData;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      await sendBookingEmail(result.data);

      toast({
        title: "Request submitted",
        description: "Your demo request has been sent successfully.",
      });

      setSubmitted(true);
    } catch (error) {
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Unable to send your request right now.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: keyof FormData) =>
    `w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[hsl(215,58%,13%)] border text-sm text-white placeholder:text-white/35 outline-none focus:ring-2 transition-[border-color,box-shadow] ${
      errors[field]
        ? "border-red-500/80 ring-2 ring-red-500/40"
        : "border-white/15 focus:ring-primary/70 focus:border-primary/70"
    }`;

  return (
    <section id="booking-form" className="py-16 sm:py-24 px-4 sm:px-6 bg-[hsl(215,66%,8%)] border-t border-white/[0.08]">
      <div className="container max-w-2xl px-0">
        <div className="mb-10">
          <div className="flex items-center gap-3 text-[13px] font-medium text-white/60 mb-3">
            <span className="inline-block w-5 h-px bg-white/30" />
            <span>{t.booking.badge}</span>
          </div>
          <h2 className="font-display font-medium text-2xl sm:text-3xl md:text-4xl text-white mb-3 tracking-[-0.02em] leading-[1.15]">
            {t.booking.title}
          </h2>
          <p className="text-white/65 text-base leading-[1.6]">
            {t.booking.subtitle}
          </p>
        </div>

        <div className="rounded-xl p-6 sm:p-8 bg-white/[0.025] border border-white/10">
          {submitted ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-5 shadow-blue">
                <Check className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="font-display font-medium text-2xl text-white mb-2.5">{t.booking.receivedTitle}</h3>
              <p className="text-sm sm:text-base text-white/65">
                {t.booking.receivedDesc}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-white/75 mb-1.5">{t.booking.agencyName}</label>
                  <input
                    name="agencyName"
                    value={form.agencyName}
                    onChange={handleChange}
                    placeholder={t.booking.agencyPlaceholder}
                    className={inputClass("agencyName")}
                  />
                  {errors.agencyName && <p className="text-red-400 text-xs mt-1">{errors.agencyName}</p>}
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-white/75 mb-1.5">{t.booking.contactPerson}</label>
                  <input
                    name="contactPerson"
                    value={form.contactPerson}
                    onChange={handleChange}
                    placeholder={t.booking.contactPlaceholder}
                    className={inputClass("contactPerson")}
                  />
                  {errors.contactPerson && <p className="text-red-400 text-xs mt-1">{errors.contactPerson}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-white/75 mb-1.5">{t.booking.phone}</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder={t.booking.phonePlaceholder}
                    className={inputClass("phone")}
                  />
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-white/75 mb-1.5">{t.booking.email}</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={t.booking.emailPlaceholder}
                    className={inputClass("email")}
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-white/75 mb-1.5">{t.booking.listings}</label>
                <select
                  name="listings"
                  value={form.listings}
                  onChange={handleChange}
                  className={inputClass("listings")}
                  style={{ appearance: 'none' }}
                >
                  <option value="" disabled>{t.booking.listingsPlaceholder}</option>
                  <option value="1-10">{t.booking.listings1to10}</option>
                  <option value="11-30">{t.booking.listings11to30}</option>
                  <option value="31-100">{t.booking.listings31to100}</option>
                  <option value="100+">{t.booking.listings100plus}</option>
                </select>
                {errors.listings && <p className="text-red-400 text-xs mt-1">{errors.listings}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] sm:h-12 px-6 rounded-lg bg-primary text-primary-foreground text-sm sm:text-[15px] font-medium shadow-blue hover:opacity-95 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed mt-2 inline-flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin w-4 h-4" strokeWidth={1.5} />
                    <span>{t.booking.submitting}</span>
                  </>
                ) : (
                  t.booking.submit
                )}
              </button>

              <p className="text-center text-xs text-white/50">
                {t.booking.noCommitment}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default BookingForm;
