import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const inquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be 100 characters or less"),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number must be 20 characters or less")
    .refine((v) => v === "" || /^[+]?[-\d\s()]{7,20}$/.test(v), "Phone number format is invalid"),
  message: z.string().trim().min(1, "Message is required").max(2000, "Message must be 2000 characters or less"),
});

interface Props {
  propertyId: string;
  propertyTitle: string;
  open: boolean;
  onClose: () => void;
}

const ContactAgentModal = ({ propertyId, propertyTitle, open, onClose }: Props) => {
  const { user, isPremium } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(`Hi, I'm interested in "${propertyTitle}". Please contact me with more details.`);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user?.email, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!user) {
      toast({ title: "Please sign in first", description: "You need an account to contact agents.", variant: "destructive" });
      return;
    }

    const parsed = inquirySchema.safeParse({ name, email, phone, message });
    if (!parsed.success) {
      toast({
        title: t.modals.checkDetails,
        description: parsed.error.errors[0]?.message || "Invalid inquiry details.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("inquiries").insert({
        user_id: user.id,
        property_id: propertyId,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        message: parsed.data.message,
        is_priority: isPremium, // Sets true if they are a premium buyer
      });
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: t.modals.inquirySent, description: t.modals.inquirySentDesc });
        onClose();
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Unable to send inquiry right now.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">{t.modals.contactTitle}</DialogTitle>
        </DialogHeader>
        {!user ? (
          <p className="text-muted-foreground text-sm py-4">
            {t.modals.pleasePrefix}{" "}
            <Link to="/auth" state={{ from: location.pathname + location.search }} className="text-primary font-medium hover:underline">
              {t.auth.signInLink}
            </Link>{" "}
            {t.modals.signInToContact}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isPremium && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-700 px-3 py-2 rounded-lg text-sm flex items-center gap-2 mb-2">
                <span className="font-bold flex items-center gap-1">⭐ Premium:</span> {t.modals.premiumBanner}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="contact-name">{t.modals.nameLabel}</Label>
              <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">{t.modals.emailLabel}</Label>
              <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-phone">{t.modals.phoneOptionalLabel}</Label>
              <Input id="contact-phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-message">{t.modals.messageLabel}</Label>
              <Textarea id="contact-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={2000} required />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl gradient-blue text-primary-foreground font-semibold shadow-blue hover:opacity-90 transition-all disabled:opacity-50"
            >
              {submitting ? t.modals.sending : t.modals.sendInquiry}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ContactAgentModal;
