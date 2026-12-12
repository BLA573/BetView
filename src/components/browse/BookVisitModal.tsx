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
import { CalendarCheck } from "lucide-react";
import { sendVisitNotification } from "@/lib/sendVisitNotification";

const getLocalTodayIso = () => {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().split("T")[0];
};

const visitSchema = z.object({
  name: z.string().trim().min(1, "Full name is required").max(100, "Name must be 100 characters or less"),
  phone: z
    .string()
    .trim()
    .min(7, "Valid phone number required")
    .max(20, "Phone number must be 20 characters or less")
    .regex(/^[+]?[-\d\s()]{7,20}$/, "Phone number format is invalid"),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  preferredDate: z
    .string()
    .trim()
    .refine((v) => v === "" || v >= getLocalTodayIso(), "Preferred date cannot be in the past"),
  preferredTime: z.string().trim().max(20),
  message: z.string().trim().max(2000, "Message must be 2000 characters or less"),
});

interface Props {
  propertyId: string;
  propertyTitle: string;
  open: boolean;
  onClose: () => void;
}

const BookVisitModal = ({ propertyId, propertyTitle, open, onClose }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: user?.email || "",
    preferredDate: "",
    preferredTime: "",
    message: "",
    consent: false,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.email && !form.email) {
      setForm((f) => ({ ...f, email: user.email || "" }));
    }
  }, [user?.email, form.email]);

  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!user) {
      toast({ title: "Please sign in first", variant: "destructive" });
      return;
    }
    if (!form.consent) {
      toast({ title: "Please consent to contact", variant: "destructive" });
      return;
    }

    const parsed = visitSchema.safeParse(form);
    if (!parsed.success) {
      toast({
        title: "Please check your details",
        description: parsed.error.errors[0]?.message || "Invalid visit request details.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { error, data } = await supabase.from("visit_requests").insert({
        user_id: user.id,
        property_id: propertyId,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email,
        preferred_date: parsed.data.preferredDate || null,
        preferred_time: parsed.data.preferredTime || null,
        message: parsed.data.message || null,
        status: "pending",
      }).select();
      if (error) {
        toast({ title: "Error submitting request", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Visit request submitted!", description: "The agency will contact you to confirm." });
        // Fire-and-forget — email failure must not affect the user experience
        void sendVisitNotification({
          propertyId,
          propertyTitle,
          visitorName:     parsed.data.name,
          visitorEmail:    parsed.data.email,
          visitorPhone:    parsed.data.phone,
          preferredDate:   parsed.data.preferredDate || null,
          preferredTime:   parsed.data.preferredTime || null,
          message:         parsed.data.message || null,
          visitRequestId:  data?.[0]?.id ?? "",
        });
        onClose();
      }
    } catch (err) {
      toast({
        title: "Error submitting request",
        description: err instanceof Error ? err.message : "Unable to submit visit request right now.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-primary" /> Book a Visit
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">"{propertyTitle}"</p>
        </DialogHeader>
        {!user ? (
          <p className="text-muted-foreground text-sm py-4">
            Please{" "}
            <Link to="/auth" state={{ from: location.pathname + location.search }} className="text-primary font-medium hover:underline">
              sign in
            </Link>{" "}
            to book a visit.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="visit-name">Full Name *</Label>
              <Input id="visit-name" value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={100} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="visit-phone">Phone *</Label>
                <Input id="visit-phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} maxLength={20} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit-email">Email *</Label>
                <Input id="visit-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} maxLength={255} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="visit-date">Preferred Date</Label>
                <Input id="visit-date" type="date" value={form.preferredDate} onChange={(e) => set("preferredDate", e.target.value)} min={getLocalTodayIso()} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit-time">Preferred Time</Label>
                <Input id="visit-time" type="time" value={form.preferredTime} onChange={(e) => set("preferredTime", e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="visit-message">Notes / Message</Label>
              <Textarea id="visit-message" value={form.message} onChange={(e) => set("message", e.target.value)} rows={3} maxLength={2000} placeholder="Any specific questions or requirements?" />
            </div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={form.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1" />
              <span className="text-sm text-muted-foreground">I consent to being contacted by the agency regarding this visit request. *</span>
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl gradient-blue text-primary-foreground font-semibold shadow-blue hover:opacity-90 transition-all disabled:opacity-50"
            >
              {submitting ? "Submitting…" : "Submit Visit Request"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BookVisitModal;
