import { useLocation, useParams } from "wouter";
import { useGetKit, getGetKitQueryKey } from "@workspace/api-client-react";
import { StepProgress } from "@/components/StepProgress";
import { Button } from "@/components/ui/button";
import { ChevronRight, Box, LayoutGrid } from "lucide-react";
import { motion } from "framer-motion";

export default function Packing() {
  const { id } = useParams<{ id: string }>();
  const numericId = parseInt(id, 10);
  const [, navigate] = useLocation();

  const { data: kit, isLoading, error } = useGetKit(numericId, {
    query: { enabled: !!numericId, queryKey: getGetKitQueryKey(numericId) },
  });

  if (isLoading) {
    return <div className="min-h-[100dvh] flex items-center justify-center font-bold text-gray-500">Cargando kit...</div>;
  }

  if (error || !kit) return <div className="p-8 text-center text-red-500 font-bold text-xl">Error al cargar kit</div>;

  const itemColors = [
    "bg-red-100 border-red-300 text-red-900",
    "bg-green-100 border-green-300 text-green-900",
    "bg-amber-100 border-amber-300 text-amber-900",
    "bg-gray-100 border-gray-300 text-gray-900",
    "bg-red-200 border-red-400 text-red-900",
    "bg-green-200 border-green-400 text-green-900",
  ];

  const products = kit.products || [];
  const numProducts = products.length;
  const cols = Math.ceil(Math.sqrt(numProducts));
  const rows = Math.ceil(numProducts / cols);
  const w = 100 / cols;
  const h = 100 / rows;

  const packingLayout = products.map((p, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return { productId: p.id, label: p.sku, x: col * w, y: row * h, w: w - 2, h: h - 2 };
  });

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col pb-24">
      <StepProgress currentStep="packing" />

      <main className="flex-1 w-full max-w-5xl mx-auto p-6 flex flex-col gap-8 mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-600 to-red-500" />
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-800 mt-2">Fase de Empaque</h1>
          <p className="text-gray-500 font-medium text-lg">Siga el diagrama para acomodar los artículos en la caja.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 flex flex-col gap-6">
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-3xl p-6 shadow-lg text-white relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-red-600 rounded-l-3xl" />
              <div className="flex items-center gap-3 mb-6 bg-white/10 w-fit px-4 py-2 rounded-xl">
                <Box className="w-6 h-6" />
                <h2 className="text-base font-medium leading-relaxed">Caja Requerida</h2>
              </div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-white/50 mb-1">Tipo de Caja</p>
              <p className="text-white font-medium leading-relaxed mb-4">{kit.boxType?.name || "Estándar"}</p>
              <p className="text-xs font-extrabold uppercase tracking-widest text-white/50 mb-1">Dimensiones</p>
              <p className="text-white font-medium leading-relaxed mb-4">{kit.boxType?.dimensions || "N/A"}</p>
              {kit.boxType?.description && (
                <>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-white/50 mb-1">Descripción</p>
                  <p className="text-white font-medium leading-relaxed">{kit.boxType.description}</p>
                </>
              )}
              {kit.kitCode && (
                <div className="mt-4 border-t border-white/10 pt-4">
                  <p className="text-xs font-extrabold uppercase tracking-widest text-white/50 mb-1">Código de Kit</p>
                  <p className="text-white font-medium leading-relaxed">{kit.kitCode}</p>
                </div>
              )}
            </div>

            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex-1">
              <h3 className="font-extrabold text-xs uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                <LayoutGrid className="w-4 h-4" /> Lista de empaque
              </h3>
              <ul className="flex flex-col gap-4">
                {packingLayout.map((item, i) => (
                  <motion.li
                    key={item.productId}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100"
                  >
                    <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-black text-white text-sm">
                      {i + 1}
                    </div>
                    <span className="font-medium text-gray-700">{item.label}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>

          <div className="md:col-span-2 bg-white border border-gray-100 rounded-3xl p-8 flex flex-col items-center justify-center relative min-h-[500px] shadow-sm">
            <div className="absolute top-6 left-6 bg-gray-100 px-4 py-2 rounded-full">
              <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-widest">Diagrama Superior</h3>
            </div>
            <div className="relative w-full max-w-md aspect-[4/3] border-[6px] border-gray-200 rounded-2xl p-3 bg-gray-50 shadow-inner">
              {packingLayout.map((item, i) => {
                const colorClass = itemColors[i % itemColors.length];
                return (
                  <motion.div
                    key={item.productId}
                    className={`absolute border-2 rounded-xl shadow-md backdrop-blur-sm flex flex-col items-center justify-center p-2 text-center overflow-hidden ${colorClass}`}
                    style={{ left: `${item.x + 1}%`, top: `${item.y + 1}%`, width: `${item.w}%`, height: `${item.h}%` }}
                    initial={{ opacity: 0, scale: 0.8, y: -20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.2, type: "spring", stiffness: 200, damping: 15 }}
                  >
                    <div className="w-6 h-6 rounded-full bg-white/70 flex items-center justify-center font-black text-xs mb-1">{i + 1}</div>
                    <span className="text-[10px] sm:text-xs font-bold font-mono leading-tight truncate w-full drop-shadow-sm px-1">{item.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-20">
        <div className="max-w-5xl mx-auto flex justify-end">
          <Button
            size="lg"
            onClick={() => navigate(`/kit/${kit.id}/done`)}
            className="text-lg px-12 gap-3 h-16 rounded-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg font-bold"
          >
            Completar Empaque
            <ChevronRight className="w-6 h-6 stroke-[3]" />
          </Button>
        </div>
      </div>
    </div>
  );
}
