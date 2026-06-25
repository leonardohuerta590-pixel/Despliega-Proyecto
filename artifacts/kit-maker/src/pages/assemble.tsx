import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useGetKit, getGetKitQueryKey, useUpdateKit } from "@workspace/api-client-react";
import { useKit } from "@/context/KitContext";
import { StepProgress } from "@/components/StepProgress";
import { LocationBadge } from "@/components/LocationBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, ChevronRight, AlertTriangle, ScanLine, XOctagon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export default function Assemble() {
  const { id } = useParams<{ id: string }>();
  const numericId = parseInt(id, 10);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: kit, isLoading, error } = useGetKit(numericId, {
    query: { enabled: !!numericId, queryKey: getGetKitQueryKey(numericId) },
  });
  const updateKit = useUpdateKit();

  const { getKitState, markValidated } = useKit();
  const [scanInputs, setScanInputs] = useState<Record<number, string>>({});
  const [errorProducts, setErrorProducts] = useState<Record<number, string>>({});

  if (isLoading) {
    return <div className="min-h-[100dvh] flex items-center justify-center font-bold text-gray-500">Cargando kit...</div>;
  }

  if (error || !kit) {
    return <div className="p-8 text-center text-red-500 font-bold text-xl">Error al cargar kit</div>;
  }

  const kitState = getKitState(numericId);
  const allValidated = kit.products.length > 0 && kit.products.every((p) => kitState.validatedItems[p.id]);
  const progressPercentage =
    kit.products.length > 0
      ? (Object.keys(kitState.validatedItems).length / kit.products.length) * 100
      : 0;

  const handleScan = (e: React.FormEvent, productId: number, sku: string) => {
    e.preventDefault();
    const currentInput = scanInputs[productId] || "";

    if (currentInput.trim().toUpperCase() === sku.toUpperCase()) {
      setErrorProducts((prev) => { const next = { ...prev }; delete next[productId]; return next; });
      markValidated(numericId, productId);

      if (kit.status === "pending") {
        updateKit.mutate(
          { id: numericId, data: { status: "in-progress" } },
          {
            onSuccess: (updatedData) => {
              queryClient.setQueryData(getGetKitQueryKey(numericId), (old: any) =>
                old ? { ...old, status: updatedData.status } : old,
              );
            },
          },
        );
      }
    } else {
      setErrorProducts((prev) => ({ ...prev, [productId]: currentInput }));
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col pb-32">
      <StepProgress currentStep="assemble" />

      <main className="flex-1 w-full max-w-4xl mx-auto p-6 flex flex-col gap-8 mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-600 to-red-500" />
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-800 mt-2">
            Fase de Recolección y Validación
          </h1>
          <div className="flex items-center gap-2">
            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-md font-mono font-bold">{kit.id}</span>
            <span className="text-gray-500 font-medium text-lg">— {kit.name}</span>
          </div>
        </div>

        <div className="grid gap-6">
          {kit.products.map((product) => {
            const isValidated = kitState.validatedItems[product.id];
            const hasError = !!errorProducts[product.id];

            return (
              <div
                key={product.id}
                className={cn(
                  "bg-white rounded-2xl p-6 transition-all duration-300 relative border",
                  isValidated
                    ? "shadow-sm border-l-8 border-l-green-600 opacity-70"
                    : "shadow-md border-gray-100 border-l-8 border-l-red-500",
                )}
              >
                {isValidated && (
                  <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] rounded-2xl z-10 flex items-center justify-center pointer-events-none">
                    <div className="bg-green-600 text-white p-3 rounded-full shadow-lg">
                      <Check className="w-8 h-8 stroke-[3]" />
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col md:flex-row gap-6 justify-between md:items-center">
                    <div className="flex flex-col gap-4">
                      <div>
                        <p className="text-lg text-gray-600 font-medium">{product.name}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="bg-amber-100 rounded-xl px-5 py-2 flex flex-col items-center justify-center border border-amber-200">
                          <span className="text-[10px] uppercase text-amber-700 font-extrabold tracking-widest">Cant</span>
                          <span className="text-2xl font-black text-amber-900">{product.qty}</span>
                        </div>
                        {product.location && <LocationBadge location={product.location} />}
                      </div>
                    </div>
                  </div>

                  {!isValidated && (
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mt-2">
                      <form onSubmit={(e) => handleScan(e, product.id, product.sku)} className="flex flex-col gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm">
                            <ScanLine className="w-4 h-4 text-red-600" />
                          </div>
                          <label className="font-extrabold text-sm text-gray-500 uppercase tracking-widest">
                            Validar Artículo
                          </label>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4">
                          <Input
                            value={scanInputs[product.id] || ""}
                            onChange={(e) => setScanInputs((prev) => ({ ...prev, [product.id]: e.target.value }))}
                            className="h-14 text-xl font-mono bg-white border-gray-200 focus:border-red-500 focus:ring-4 focus:ring-red-500/20 rounded-xl"
                            placeholder="Escanear SKU..."
                            autoComplete="off"
                          />
                          <Button type="submit" size="lg" className="h-14 px-8 text-lg rounded-xl bg-gray-900 hover:bg-black text-white font-bold">
                            Validar
                          </Button>
                        </div>
                        {hasError && (
                          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 mt-1">
                            <XOctagon className="w-5 h-5 shrink-0" />
                            <span className="font-medium text-sm">SKU incorrecto, intenta de nuevo.</span>
                          </div>
                        )}
                      </form>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {kit.products.length === 0 && (
            <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-xl font-bold">
              No hay productos en este kit
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-40">
        <div className="absolute top-0 left-0 h-1 bg-gray-100 w-full">
          <div
            className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div className="max-w-4xl mx-auto flex items-center justify-between mt-2">
          <div className="flex items-center gap-3">
            {!allValidated ? (
              <div className="bg-amber-100 text-amber-600 p-2 rounded-full"><AlertTriangle className="w-6 h-6" /></div>
            ) : (
              <div className="bg-green-100 text-green-600 p-2 rounded-full"><Check className="w-6 h-6" /></div>
            )}
            <div className="flex flex-col">
              <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">Progreso</span>
              <span className="font-extrabold text-gray-800 text-lg">
                {Object.keys(kitState.validatedItems).length} de {kit.products.length} validados
              </span>
            </div>
          </div>

          <Button
            size="lg"
            disabled={!allValidated || kit.products.length === 0}
            onClick={() => navigate(`/kit/${kit.id}/packing`)}
            className="text-lg px-8 gap-2 rounded-full h-14 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg disabled:opacity-50 disabled:shadow-none"
          >
            Siguiente: Empaque
            <ChevronRight className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
