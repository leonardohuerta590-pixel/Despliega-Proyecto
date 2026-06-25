import { useLocation, useParams } from "wouter";
import { useGetKit, getGetKitQueryKey, useCompleteKit } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { StepProgress } from "@/components/StepProgress";
import { LocationBadge } from "@/components/LocationBadge";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, MapPin, PartyPopper } from "lucide-react";
import { useKit } from "@/context/KitContext";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Done() {
  const { id } = useParams<{ id: string }>();
  const numericId = parseInt(id, 10);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: kit, isLoading, error } = useGetKit(numericId, {
    query: { enabled: !!numericId, queryKey: getGetKitQueryKey(numericId) },
  });

  const completeKitMutation = useCompleteKit();
  const { resetKit } = useKit();

  if (isLoading) {
    return <div className="min-h-[100dvh] flex items-center justify-center font-bold text-gray-500">Cargando kit...</div>;
  }

  if (error || !kit) return <div className="p-8 text-center text-red-500 font-bold text-xl">Kit no encontrado</div>;

  const handleComplete = () => {
    completeKitMutation.mutate(
      { id: numericId },
      {
        onSuccess: () => {
          resetKit(numericId);
          toast({ title: "Kit completado", description: "El kit ha sido marcado como completado." });
          navigate("/");
        },
        onError: () => {
          toast({ title: "Error", description: "Hubo un error al completar el kit.", variant: "destructive" });
        },
      },
    );
  };

  const particles = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    x: Math.random() * 200 - 100,
    y: Math.random() * -200 - 50,
    scale: Math.random() * 0.5 + 0.5,
    color: ["#16a34a", "#dc2626", "#1f2937", "#ffffff"][Math.floor(Math.random() * 4)],
  }));

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col pb-24 overflow-hidden">
      <StepProgress currentStep="done" />

      <main className="flex-1 w-full max-w-3xl mx-auto p-6 flex flex-col items-center justify-center gap-10 mt-8 text-center relative">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute w-3 h-3 rounded-full"
              style={{ backgroundColor: p.color }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
              animate={{ x: p.x * 2, y: p.y * 2, opacity: 0, scale: p.scale }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.6, duration: 0.6 }}
          className="bg-gradient-to-br from-green-500 to-green-700 p-8 rounded-[2rem] shadow-xl shadow-green-500/30 relative z-10"
        >
          <div className="absolute -top-4 -right-4 bg-red-600 p-3 rounded-full shadow-lg">
            <PartyPopper className="w-8 h-8 text-white" />
          </div>
          <CheckCircle className="w-24 h-24 text-white stroke-[2.5]" />
        </motion.div>

        <div className="flex flex-col gap-3 relative z-10">
          <h1 className="text-5xl font-black tracking-tight text-gray-900">¡Kit Ensamblado!</h1>
          <p className="text-xl text-gray-500 font-medium">
            <span className="font-mono bg-gray-100 px-3 py-1 rounded-md text-gray-700 mr-2 font-bold">#{kit.id}</span>
            {kit.name}
          </p>
        </div>

        {kit.finalLocation && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-full bg-white border border-gray-100 rounded-3xl p-8 shadow-md flex flex-col gap-6 text-left relative z-10"
          >
            <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="bg-red-100 p-2 rounded-xl">
                <MapPin className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-xl font-extrabold uppercase tracking-wider text-gray-800">Ubicación Final</h2>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
              <LocationBadge location={kit.finalLocation} size="lg" className="shadow-none border-gray-200 bg-gray-50" />
              <div className="flex-1">
                <p className="text-sm text-gray-400 uppercase tracking-widest font-extrabold mb-3">Instrucciones</p>
                <div className="bg-amber-50 border border-amber-100 p-5 rounded-2xl text-amber-900 font-medium shadow-inner">
                  {kit.finalLocation.descripcion || "Sin instrucciones adicionales."}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="w-full relative z-10"
        >
          <Button
            size="lg"
            onClick={handleComplete}
            disabled={completeKitMutation.isPending}
            className="text-xl h-20 px-16 gap-4 w-full md:w-auto rounded-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold shadow-xl shadow-green-600/20"
          >
            {completeKitMutation.isPending ? "Completando..." : "Marcar como Completado"}
            {!completeKitMutation.isPending && (
              <div className="bg-white/20 p-2 rounded-full">
                <ArrowRight className="w-6 h-6 stroke-[3]" />
              </div>
            )}
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
