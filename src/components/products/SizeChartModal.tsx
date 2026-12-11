import { AnimatePresence, motion } from 'motion/react';
import { Ruler, X } from 'lucide-react';

interface SizeChartRow {
  uk: number;
  us: number;
  eu: number;
  cm: number;
}

const SIZE_CHART_ROWS: SizeChartRow[] = [
  { uk: 4, us: 5, eu: 37, cm: 22.9 },
  { uk: 5, us: 6, eu: 38, cm: 23.7 },
  { uk: 6, us: 7, eu: 39, cm: 24.6 },
  { uk: 6.5, us: 7.5, eu: 40, cm: 25.0 },
  { uk: 7, us: 8, eu: 40.5, cm: 25.4 },
  { uk: 7.5, us: 8.5, eu: 41, cm: 25.8 },
  { uk: 8, us: 9, eu: 42, cm: 26.2 },
  { uk: 8.5, us: 9.5, eu: 42.5, cm: 26.7 },
  { uk: 9, us: 10, eu: 43, cm: 27.1 },
  { uk: 9.5, us: 10.5, eu: 44, cm: 27.5 },
  { uk: 10, us: 11, eu: 44.5, cm: 27.9 },
  { uk: 10.5, us: 11.5, eu: 45, cm: 28.3 },
  { uk: 11, us: 12, eu: 46, cm: 28.8 },
  { uk: 11.5, us: 12.5, eu: 46.5, cm: 29.2 },
  { uk: 12, us: 13, eu: 47, cm: 29.6 },
  { uk: 13, us: 14, eu: 48.5, cm: 30.5 },
];

interface SizeChartButtonProps {
  onClick: () => void;
  className?: string;
}

export function SizeChartButton({
  onClick,
  className = '',
}: SizeChartButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#666666] hover:text-[#151515] transition-colors cursor-pointer ${className}`}
    >
      <Ruler className="h-3.5 w-3.5" />
      <span className="underline underline-offset-4">Size chart</span>
    </button>
  );
}

interface SizeChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUkSize?: number | null;
}

export function SizeChartModal({
  isOpen,
  onClose,
  selectedUkSize,
}: SizeChartModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="TaperedX Size Chart"
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl bg-white text-[#151515] shadow-2xl border border-[#E5E5E2]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EEEEEE]">
              <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-[#151515]">
                TAPEREDX SIZE CHART
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close size chart"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F5F5F5] text-[#151515] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto p-5 space-y-5">
              <div className="overflow-hidden rounded-xl border border-[#EEEEEE]">
                <table className="w-full text-center border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#151515] text-white">
                      <th className="py-2.5 px-3 font-bold uppercase tracking-wider">
                        UK
                      </th>
                      <th className="py-2.5 px-3 font-bold uppercase tracking-wider">
                        US
                      </th>
                      <th className="py-2.5 px-3 font-bold uppercase tracking-wider">
                        EU
                      </th>
                      <th className="py-2.5 px-3 font-bold uppercase tracking-wider">
                        CM
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0EE]">
                    {SIZE_CHART_ROWS.map((row) => {
                      const isHighlighted = selectedUkSize === row.uk;
                      return (
                        <tr
                          key={row.uk}
                          className={
                            isHighlighted
                              ? 'bg-[#FFF3CD] font-bold text-[#151515]'
                              : 'bg-white text-[#222222] hover:bg-[#FAFAFA]'
                          }
                        >
                          <td className="py-2.5 px-3 font-bold">{row.uk}</td>
                          <td className="py-2.5 px-3">{row.us}</td>
                          <td className="py-2.5 px-3">{row.eu}</td>
                          <td className="py-2.5 px-3">{row.cm}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* How to Measure */}
              <div className="space-y-2 text-xs text-[#333333] leading-relaxed">
                <h3 className="font-bold uppercase tracking-wider text-[#151515]">
                  HOW TO MEASURE
                </h3>
                <ul className="space-y-1 uppercase text-[11px] text-[#555555]">
                  <li>
                    STAND ON A SHEET OF PAPER WITH YOUR HEEL AGAINST A WALL.
                  </li>
                  <li>
                    MARK THE TIP OF YOUR LONGEST TOE AND MEASURE HEEL TO TOE IN
                    CM.
                  </li>
                  <li>
                    MEASURE BOTH FEET AND USE THE LONGER ONE. MATCH IT TO THE CM
                    COLUMN.
                  </li>
                </ul>
                <p className="pt-1 uppercase text-[11px] text-[#555555]">
                  BETWEEN TWO SIZES? GO FOR THE LARGER ONE. FIT CAN VARY SLIGHTLY
                  BETWEEN MODELS.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
