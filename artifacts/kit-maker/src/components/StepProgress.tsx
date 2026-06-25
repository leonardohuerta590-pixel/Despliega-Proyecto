import { useLocation } from "wouter";
import { Package, CheckCircle, ChevronRight, Truck, Home } from "lucide-react";

type Step = "assemble" | "packing" | "done";

const STEPS: { id: Step; label: string; icon: React.ReactNode }[] = [
  { id: "assemble", label: "Recolección",  icon: <Package className="w-4 h-4" /> },
  { id: "packing",  label: "Empaque",      icon: <Truck className="w-4 h-4" /> },
  { id: "done",     label: "Completado",   icon: <CheckCircle className="w-4 h-4" /> },
];

const STEP_ORDER: Step[] = ["assemble", "packing", "done"];

export function StepProgress({ currentStep }: { currentStep: Step }) {
  const [, navigate] = useLocation();
  const currentIdx = STEP_ORDER.indexOf(currentStep);

  return (
    <header className="bg-gradient-to-r from-red-700 to-red-600 text-white py-4 px-6 shadow-sm flex-shrink-0">
      <div className="max-w-4xl mx-auto flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white/80 px-3 py-1.5 rounded-lg transition font-semibold"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Inicio</span>
          </button>
          <span className="text-white/40 text-xs">·</span>
          <span className="text-xs text-white/60 font-medium uppercase tracking-widest">Guía de Ensamble</span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {STEPS.map((step, i) => {
            const isDone  = i < currentIdx;
            const isCurrent = i === currentIdx;
            return (
              <div key={step.id} className="flex items-center gap-1 sm:gap-2">
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isCurrent ? "bg-white text-red-700 shadow-lg"
                    : isDone   ? "bg-green-600 text-white"
                               : "bg-white/10 text-white/50"
                  }`}
                >
                  {step.icon}
                  <span className="hidden sm:inline">{step.label}</span>
                  <span className="sm:hidden">{i + 1}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 ${isDone ? "text-green-400" : "text-white/30"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
