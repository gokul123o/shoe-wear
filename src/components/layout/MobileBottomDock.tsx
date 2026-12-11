import { Home, LayoutGrid } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { openWhatsAppEnquiry } from '../../utils/whatsapp';
import { WhatsAppIcon } from '../icons/WhatsAppIcon';

export function MobileBottomDock() {
  const { activeView, setActiveView, openCatalogPage } = useStore();

  const isHome = activeView === 'sneakers';
  const isShop = activeView === 'catalog' || activeView === 'product';
  const activeIndex = isShop ? 1 : 0;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[390px] rounded-full bg-[#141418]/92 backdrop-blur-xl border border-white/15 p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
    >
      <div className="relative grid grid-cols-3 items-center">
        {/* Sliding Active Pill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 rounded-full bg-[#E50914] transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />

        <button
          type="button"
          onClick={() => setActiveView('sneakers')}
          className={`relative z-10 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-colors active:scale-95 cursor-pointer ${
            isHome ? 'text-white' : 'text-zinc-300'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => openCatalogPage()}
          className={`relative z-10 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-colors active:scale-95 cursor-pointer ${
            isShop ? 'text-white' : 'text-zinc-300'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>Shop</span>
        </button>

        <button
          type="button"
          onClick={() =>
            openWhatsAppEnquiry(
              'Hi taperedx.in! I would like sneaker sizing & availability assistance.'
            )
          }
          className="relative z-10 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-zinc-300 hover:text-white transition-colors active:scale-95 cursor-pointer"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" />
          <span>WhatsApp</span>
        </button>
      </div>
    </nav>
  );
}
