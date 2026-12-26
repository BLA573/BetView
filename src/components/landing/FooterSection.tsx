import { Link } from "react-router-dom"; 
import { Facebook, Twitter, Linkedin, Instagram, Globe, Mail, MapPin, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const FooterSection = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();

  return (
    <footer className="bg-[hsl(215,66%,6%)] border-t border-white/10">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        {/* Top Section: 1 col mobile, 2 cols tablet, 6 cols desktop (2 for brand + 4 for links) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-8 mb-14">
          
          {/* Brand & Mission (spans 2 columns) */}
          <div className="lg:col-span-2 flex flex-col gap-5 lg:pr-8">
            <Link 
              to="/" 
              className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md w-fit"
              aria-label="BetView Home"
            >
              <img
                src="/betview_logo_primary.png"
                alt="BetView logo"
                className="h-9 w-auto object-contain"
              />
            </Link>
            
            <p className="text-white/55 leading-[1.6] max-w-sm text-sm">
              {t.footer.tagline}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-1 mt-1">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Follow us on Facebook" className="p-2 -ml-2 text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center">
                <Facebook className="w-4 h-4" strokeWidth={1.5} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Follow us on X/Twitter" className="p-2 text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center">
                <Twitter className="w-4 h-4" strokeWidth={1.5} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="Follow us on LinkedIn" className="p-2 text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center">
                <Linkedin className="w-4 h-4" strokeWidth={1.5} />
              </a>
              <a href="https://www.instagram.com/betview.et" target="_blank" rel="noopener noreferrer" aria-label="Follow us on Instagram" className="p-2 text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center">
                <Instagram className="w-4 h-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* Platform */}
          <div className="flex flex-col gap-4">
            <h3 className="text-white font-display font-medium text-sm">{t.footer.platform}</h3>
            <ul className="flex flex-col gap-2.5">
              <li><Link to="/browse" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.footer.browseProperties}</Link></li>
              <li><Link to="/#vr-demo" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.common.vrDemo}</Link></li>
              <li><Link to="/agency" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.footer.agencyDashboard}</Link></li>
              <li><Link to="/pricing" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.footer.pricingPlans}</Link></li>
              <li><Link to="/#booking-form" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.footer.requestScan}</Link></li>
            </ul>
          </div>

          {/* Guide */}
          <div className="flex flex-col gap-4">
            <h3 className="text-white font-display font-medium text-sm">{t.footer.company}</h3>
            <ul className="flex flex-col gap-2.5">
              <li><Link to="/#solution" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.footer.howItWorks}</Link></li>
              <li><Link to="/#agencies" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.common.forAgencies}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="flex flex-col gap-4">
            <h3 className="text-white font-display font-medium text-sm">{t.footer.support}</h3>
            <ul className="flex flex-col gap-2.5">
              <li><Link to="/#booking-form" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.footer.contactUs}</Link></li>
              <li><a href="tel:+251931503581" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block tabular-nums">+251 93 150 3581</a></li>
              <li><a href="mailto:info@betview.et" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">info@betview.et</a></li>
            </ul>
          </div>

          {/* Legal & Contact */}
          <div className="flex flex-col gap-4">
            <h3 className="text-white font-display font-medium text-sm">{t.footer.legalContact}</h3>
            <ul className="flex flex-col gap-2.5">
              <li><Link to="/privacy" className="text-sm text-white/55 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 inline-block">{t.footer.privacyPolicy}</Link></li>
            </ul>
            <div className="mt-1 flex flex-col gap-2.5 text-sm text-white/55">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-white/45 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Addis Ababa, Ethiopia</span>
              </div>
              <a href="mailto:info@betview.et" className="flex items-center gap-2.5 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-0.5 w-fit">
                <Mail className="w-4 h-4 text-white/45 flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>info@betview.et</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Stacked on mobile, flex on tablet/desktop */}
        <div className="pt-8 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-4">
          
          {/* Left: Copyright */}
          <div className="text-sm text-white/45 text-center lg:text-left order-3 lg:order-1 w-full lg:w-auto">
            © {currentYear} BetView · ቤት View. All rights reserved.
          </div>

          {/* Center: Language/Region */}
          <div className="order-2 lg:order-2 flex justify-center w-full lg:w-auto">
            <button 
              type="button"
              className="flex items-center gap-2 text-white/65 hover:text-white transition-colors text-sm px-3.5 py-2 rounded-lg bg-white/[0.03] border border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary min-h-[44px]"
            >
              <Globe className="w-4 h-4 text-white/55" strokeWidth={1.5} aria-hidden="true" />
              <span>English (ET)</span>
            </button>
          </div>

          {/* Right: Newsletter */}
          <form className="order-1 lg:order-3 w-full lg:w-auto flex flex-col sm:flex-row items-center gap-2.5" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <div className="relative w-full sm:w-64">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/45" strokeWidth={1.5} aria-hidden="true" />
              <input 
                type="email" 
                id="newsletter-email"
                required
                placeholder="Subscribe to newsletter" 
                className="w-full bg-[hsl(215,58%,11%)] border border-white/15 text-white placeholder:text-white/35 text-sm rounded-lg pl-9 pr-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/70 focus:border-primary/70 transition-[border-color,box-shadow] min-h-[44px]"
              />
            </div>
            <button 
              type="submit" 
              className="w-full sm:w-auto px-5 py-2.5 bg-primary text-primary-foreground text-sm font-medium rounded-lg transition-colors hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 flex items-center justify-center gap-2 min-h-[44px]"
            >
              Subscribe
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>

        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
