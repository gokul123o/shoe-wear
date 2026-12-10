import { ArrowLeft, Mail, MessageCircle } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import { openWhatsAppEnquiry } from '../../utils/whatsapp';

interface InfoPageProps {
  mode: 'about' | 'contact';
}

export function InfoPage({ mode }: InfoPageProps) {
  const { setActiveView, openCatalogPage } = useStore();

  return (
    <section className="min-h-[75vh] bg-[#FAF9F7] pt-32 pb-20 text-[#151515]">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <button
          type="button"
          onClick={() => setActiveView('sneakers')}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#666666] hover:text-[#E50914] mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </button>

        {mode === 'about' ? (
          <div className="space-y-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E50914]">
              ABOUT TAPEREDX INDIA
            </p>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              Your Sneaker &amp; Jersey Link.
            </h1>
            <p className="text-base text-[#444444] leading-relaxed">
              TaperedX curates street-ready performance sneakers, everyday
              runners, basketball silhouettes, and KITS.DEX football jerseys for
              collectors and athletes across India. Every pair is quality-checked
              and supported with direct UK &amp; EU sizing guidance.
            </p>
            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openCatalogPage()}
                className="rounded-full bg-[#E50914] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#C9000D] cursor-pointer"
              >
                Explore Sneakers
              </button>
              <button
                type="button"
                onClick={() => setActiveView('jersey')}
                className="rounded-full border border-[#151515] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#151515] hover:bg-[#151515] hover:text-white cursor-pointer"
              >
                Explore Jerseys
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E50914]">
              CONTACT &amp; ORDER SUPPORT
            </p>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              Get In Touch.
            </h1>
            <p className="text-base text-[#444444] leading-relaxed">
              Need help choosing between UK and EU sizes or tracking an enquiry?
              Reach our team directly via WhatsApp or email.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  openWhatsAppEnquiry(
                    'Hi TaperedX! I have a question about sizing and availability.'
                  )
                }
                className="flex items-center gap-3 rounded-2xl border border-[#E5E5E2] bg-white p-5 text-left hover:border-[#E50914] transition-colors cursor-pointer"
              >
                <MessageCircle className="h-5 w-5 text-[#E50914]" />
                <div>
                  <p className="text-sm font-bold text-[#151515]">
                    WhatsApp Concierge
                  </p>
                  <p className="text-xs text-[#666666]">
                    Instant sizing &amp; order assistance
                  </p>
                </div>
              </button>

              <a
                href={`mailto:${BRAND_CONFIG.supportEmail}`}
                className="flex items-center gap-3 rounded-2xl border border-[#E5E5E2] bg-white p-5 hover:border-[#E50914] transition-colors"
              >
                <Mail className="h-5 w-5 text-[#E50914]" />
                <div>
                  <p className="text-sm font-bold text-[#151515]">
                    Email Support
                  </p>
                  <p className="text-xs text-[#666666]">
                    {BRAND_CONFIG.supportEmail}
                  </p>
                </div>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
