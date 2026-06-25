import { useState } from "react";
import { useLocation } from "wouter";
import { useListKits, useDeleteKit, useUpdateKit, getListKitsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Search, Package, ChevronRight, Clock, CheckCircle2, PlayCircle,
  Plus, Trash2, LayoutDashboard, LogOut, Wrench, BookOpen,
  Pencil, Menu, X, RotateCcw,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useKit } from "@/context/KitContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import wurthShield from "@assets/IMG-20260614-WA0010_1781577801184.jpg";

type Tab = "kits" | "assemble" | "registry";

const NAV_ITEMS: { tab: Tab; label: string; icon: React.ReactNode; color: string }[] = [
  { tab: "kits",     label: "Historial de Operaciones", icon: <Package className="w-5 h-5" />,   color: "bg-gray-900" },
  { tab: "assemble", label: "Órdenes de Trabajo",       icon: <Wrench className="w-5 h-5" />,    color: "bg-red-600" },
  { tab: "registry", label: "Catálogo de Kits",         icon: <BookOpen className="w-5 h-5" />,  color: "bg-amber-600" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("kits");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [regSearch, setRegSearch]   = useState("");
  const [selectedKitId, setSelectedKitId] = useState<string>("");
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user, logout } = useAuth();
  const { resetKit } = useKit();

  const { data: kits, isLoading, isError } = useListKits();
  const deleteKitMutation  = useDeleteKit();
  const archiveKitMutation = useUpdateKit();
  const reassembleKitMutation = useUpdateKit();

  const allKits        = kits || [];
  const visibleKits    = allKits.filter((k) => !k.archived);
  const assembleKits   = allKits.filter((k) => !k.assembleHidden);

  const pendingCount    = allKits.filter((k) => k.status === "pending").length;
  const inProgressCount = allKits.filter((k) => k.status === "in-progress").length;
  const completedCount  = allKits.filter((k) => k.status === "completed").length;

  const filteredKits = visibleKits.filter((k) =>
    k.id.toString().includes(searchTerm) ||
    k.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (k.kitCode ?? "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const filteredRegistry = allKits.filter((k) =>
    k.id.toString().includes(regSearch) ||
    k.name.toLowerCase().includes(regSearch.toLowerCase()) ||
    (k.kitCode ?? "").toLowerCase().includes(regSearch.toLowerCase()),
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListKitsQueryKey() });

  const handleArchive = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    archiveKitMutation.mutate({ id, data: { archived: true } }, {
      onSuccess: () => { toast({ title: "Kit quitado del Historial" }); invalidate(); if (selectedKitId === String(id)) setSelectedKitId(""); },
      onError:   () =>   toast({ title: "Error", description: "No se pudo quitar el kit.", variant: "destructive" }),
    });
  };

  const handleHideAssemble = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    archiveKitMutation.mutate({ id, data: { assembleHidden: true } }, {
      onSuccess: () => { toast({ title: "Kit quitado de Órdenes de Trabajo" }); invalidate(); if (selectedKitId === String(id)) setSelectedKitId(""); },
      onError:   () =>   toast({ title: "Error", description: "No se pudo quitar el kit.", variant: "destructive" }),
    });
  };

  const handleReassemble = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    reassembleKitMutation.mutate({ id, data: { status: "pending" } }, {
      onSuccess: () => {
        resetKit(id);
        toast({ title: `Kit #${id} listo para reensamblado`, description: "El progreso fue reiniciado." });
        invalidate();
        if (selectedKitId === String(id)) setSelectedKitId("");
      },
      onError: () => toast({ title: "Error", description: "No se pudo reensamblar el kit.", variant: "destructive" }),
    });
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    deleteKitMutation.mutate({ id }, {
      onSuccess: () => { toast({ title: "Kit eliminado permanentemente." }); invalidate(); if (selectedKitId === String(id)) setSelectedKitId(""); },
      onError:   () =>   toast({ title: "Error", description: "No se pudo eliminar el kit.", variant: "destructive" }),
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":     return <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200 rounded-full px-3 py-1 font-semibold"><Clock className="w-3.5 h-3.5 mr-1.5" />Pendiente</Badge>;
      case "in-progress": return <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200 rounded-full px-3 py-1 font-semibold"><PlayCircle className="w-3.5 h-3.5 mr-1.5" />En proceso</Badge>;
      case "completed":   return <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200 rounded-full px-3 py-1 font-semibold"><CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />Completado</Badge>;
      default: return null;
    }
  };

  const getStatusBorder = (status: string) => {
    switch (status) {
      case "pending":     return "border-amber-400";
      case "in-progress": return "border-red-500";
      case "completed":   return "border-green-500";
      default:            return "border-gray-200";
    }
  };

  const ArchiveButton = ({ id }: { id: number }) => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="icon" className="h-10 w-10 border-gray-200 text-gray-400 hover:bg-gray-50 flex-shrink-0" onClick={(e) => e.stopPropagation()} title="Quitar del Historial">
          <Trash2 className="w-4 h-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Quitar Kit #{id} del Historial?</AlertDialogTitle>
          <AlertDialogDescription>El kit seguirá visible en Órdenes de Trabajo y en el Catálogo.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancelar</AlertDialogCancel>
          <AlertDialogAction className="bg-gray-800 hover:bg-gray-900" onClick={(e) => handleArchive(e as unknown as React.MouseEvent, id)}>Quitar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  const AssembleHideButton = ({ id }: { id: number }) => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="icon" className="h-9 w-9 border-gray-200 text-gray-400 hover:bg-gray-50 flex-shrink-0" onClick={(e) => e.stopPropagation()} title="Quitar de Ensamblar">
          <Trash2 className="w-4 h-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Quitar Kit #{id} de Órdenes de Trabajo?</AlertDialogTitle>
          <AlertDialogDescription>El kit seguirá en el Catálogo de Kits. Solo desaparece de esta vista.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancelar</AlertDialogCancel>
          <AlertDialogAction className="bg-gray-800 hover:bg-gray-900" onClick={(e) => handleHideAssemble(e as unknown as React.MouseEvent, id)}>Quitar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  const ReassembleButton = ({ id }: { id: number }) => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 border-blue-200 text-blue-600 hover:bg-blue-50 font-bold rounded-full px-4 text-xs flex-shrink-0" onClick={(e) => e.stopPropagation()} title="Reensamblar">
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />Reensamblar
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Reensamblar Kit #{id}?</AlertDialogTitle>
          <AlertDialogDescription>
            El kit regresará a estado <strong>Pendiente</strong> y todo el progreso de escaneo será reiniciado. Podrás volver a ensamblar desde el principio.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancelar</AlertDialogCancel>
          <AlertDialogAction className="bg-blue-600 hover:bg-blue-700" onClick={(e) => handleReassemble(e as unknown as React.MouseEvent, id)}>
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />Reensamblar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  const HardDeleteButton = ({ id }: { id: number }) => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="icon" className="h-10 w-10 border-red-200 text-red-500 hover:bg-red-50 flex-shrink-0" onClick={(e) => e.stopPropagation()} title="Eliminar permanentemente">
          <Trash2 className="w-4 h-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar Kit #{id} permanentemente?</AlertDialogTitle>
          <AlertDialogDescription>Esta acción no se puede deshacer. Se elimina el kit y todos sus productos.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancelar</AlertDialogCancel>
          <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={(e) => handleDelete(e as unknown as React.MouseEvent, id)}>Eliminar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  const activeNav = NAV_ITEMS.find((n) => n.tab === tab)!;

  return (
    <div className="min-h-[100dvh] bg-gray-50 text-foreground flex flex-col">

      <header className="bg-gradient-to-r from-red-700 to-red-600 text-white py-4 px-4 shadow-lg flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            className="md:hidden bg-white/15 hover:bg-white/25 p-2 rounded-lg"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <img src={wurthShield} alt="Würth" className="h-9 w-9 object-contain rounded-lg flex-shrink-0" />
          <div className="h-7 w-px bg-white/30" />
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-extrabold tracking-tight leading-tight">Kit Maker</h1>
            <p className="text-red-200 text-xs font-medium hidden sm:block">Würth México — Asistente de Ensamble</p>
          </div>

          <div className="hidden md:flex items-center gap-5 bg-black/20 rounded-xl px-4 py-2 border border-white/10">
            <div className="text-center"><p className="text-lg font-bold leading-none">{pendingCount}</p><p className="text-xs text-red-200 font-semibold uppercase">Pendientes</p></div>
            <div className="w-px h-7 bg-white/20" />
            <div className="text-center"><p className="text-lg font-bold leading-none">{inProgressCount}</p><p className="text-xs text-red-200 font-semibold uppercase">En proceso</p></div>
            <div className="w-px h-7 bg-white/20" />
            <div className="text-center"><p className="text-lg font-bold leading-none">{completedCount}</p><p className="text-xs text-red-200 font-semibold uppercase">Completados</p></div>
          </div>

          <div className="flex items-center gap-2 ml-auto md:ml-0">
            <Button onClick={() => navigate("/dashboard")} variant="ghost" className="bg-white/15 text-white hover:bg-white/25 font-semibold px-3 text-sm hidden sm:flex">
              <LayoutDashboard className="w-4 h-4 mr-1.5" />Panel de Control
            </Button>
            <Button onClick={logout} variant="ghost" className="bg-white/10 text-white hover:bg-white/20 px-2.5" title={`Salir (${user?.username})`}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 max-w-7xl mx-auto w-full">

        <aside className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 shadow-xl flex flex-col pt-20 pb-6 px-3 transition-transform duration-200
          md:static md:inset-auto md:z-auto md:w-56 md:shadow-none md:pt-6 md:flex-shrink-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest px-3 mb-3">Menú</p>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ tab: t, label, icon }) => (
              <button
                key={t}
                onClick={() => { setTab(t); setSidebarOpen(false); }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
                  tab === t
                    ? t === "kits"     ? "bg-gray-900 text-white shadow-md"
                    : t === "assemble" ? "bg-red-600 text-white shadow-md"
                                       : "bg-amber-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {icon}
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-auto px-3">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-400 font-medium">{allKits.length} kits en total</p>
              <p className="text-xs text-gray-400">{completedCount} completados</p>
            </div>
          </div>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <main className="flex-1 p-4 md:p-6 flex flex-col gap-5 min-w-0">

          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl text-white ${activeNav.color}`}>{activeNav.icon}</div>
            <h2 className="text-xl font-extrabold text-gray-800">{activeNav.label}</h2>
          </div>

          {tab === "kits" && (
            <div className="flex flex-col gap-4">
              <div className="flex gap-3">
                <div className="relative flex-1 bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar..." className="pl-11 h-11 border-transparent bg-transparent rounded-2xl focus:border-red-400 focus:ring-2 focus:ring-red-500/20" />
                </div>
                <Button onClick={() => navigate("/kits/new")} className="bg-red-600 hover:bg-red-700 text-white font-bold h-11 px-5 rounded-2xl shadow-sm">
                  <Plus className="w-4 h-4 mr-1.5" />Nuevo
                </Button>
              </div>

              {isLoading && <><Skeleton className="h-24 w-full rounded-2xl" /><Skeleton className="h-24 w-full rounded-2xl" /></>}
              {isError && <div className="p-6 text-center text-red-500 font-bold bg-red-50 rounded-2xl border border-red-100">Error al cargar los kits</div>}

              {!isLoading && !isError && (
                filteredKits.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {filteredKits.map((kit) => (
                      <div
                        key={kit.id}
                        className={`bg-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-3 sm:items-center justify-between border-l-[5px] border-y border-r border-y-gray-100 border-r-gray-100 ${getStatusBorder(kit.status)}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-xs font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">#{kit.id}</span>
                            {getStatusBadge(kit.status)}
                          </div>
                          <p className="font-bold text-gray-800 truncate">{kit.name}</p>
                          {kit.boxType && <p className="text-xs text-gray-400 mt-0.5">{kit.boxType.name}</p>}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <ArchiveButton id={kit.id} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-14 bg-white rounded-3xl border border-gray-100 shadow-sm">
                    <Package className="w-14 h-14 mx-auto mb-3 text-gray-300" />
                    <p className="text-lg font-medium text-gray-500">{searchTerm ? `Sin resultados para "${searchTerm}"` : "Aún no tienes kits"}</p>
                    <Button onClick={() => navigate("/kits/new")} className="mt-5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full px-8">
                      <Plus className="w-4 h-4 mr-2" />Crear el primer kit
                    </Button>
                  </div>
                )
              )}
            </div>
          )}

          {tab === "assemble" && (
            <div className="flex flex-col gap-3">
              {isLoading ? (
                <><Skeleton className="h-20 w-full rounded-xl" /><Skeleton className="h-20 w-full rounded-xl" /></>
              ) : assembleKits.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium text-gray-500">No hay kits en esta vista</p>
                  <p className="text-sm text-gray-400 mt-1">Crea uno en "Historial de Operaciones"</p>
                </div>
              ) : (
                assembleKits.map((kit) => {
                  const isPending  = kit.status === "pending";
                  const isSelected = selectedKitId === String(kit.id);
                  return (
                    <div
                      key={kit.id}
                      onClick={() => isPending && setSelectedKitId(isSelected ? "" : String(kit.id))}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-xl gap-3 transition-all ${
                        isSelected        ? "bg-red-50 border-red-400 ring-2 ring-red-300 cursor-pointer"
                        : isPending       ? "bg-white border-gray-200 hover:border-red-300 hover:bg-red-50/30 cursor-pointer shadow-sm"
                        : kit.status === "completed" ? "bg-green-50/50 border-green-100 opacity-75"
                                          : "bg-red-50/30 border-red-100 opacity-75"
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-mono text-xs font-bold text-gray-600 bg-white border border-gray-200 px-2 py-0.5 rounded-md">#{kit.id}</span>
                          {getStatusBadge(kit.status)}
                        </div>
                        <p className="font-semibold text-gray-800 truncate">{kit.name}</p>
                        {kit.boxType && <p className="text-xs text-gray-400 mt-0.5">{kit.boxType.name}</p>}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {isSelected && (
                          <Button size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/kit/${kit.id}/assemble`); }} className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-full px-5 h-9 text-xs shadow-md">
                            Iniciar <ChevronRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        )}
                        {!isSelected && isPending && (
                          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); navigate(`/kit/${kit.id}/assemble`); }} className="border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-full px-4 h-9 text-xs">
                            <Wrench className="w-3.5 h-3.5 mr-1.5" />Ensamblar
                          </Button>
                        )}
                        {(kit.status === "in-progress" || kit.status === "completed") && (
                          <ReassembleButton id={kit.id} />
                        )}
                        <AssembleHideButton id={kit.id} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === "registry" && (
            <div className="flex flex-col gap-4">
              <div className="flex gap-3">
                <div className="relative flex-1 bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input value={regSearch} onChange={(e) => setRegSearch(e.target.value)} placeholder="Buscar en registro..." className="pl-11 h-11 border-transparent bg-transparent rounded-2xl focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20" />
                </div>
                <Button onClick={() => navigate("/kits/new")} className="bg-amber-500 hover:bg-amber-600 text-white font-bold h-11 px-5 rounded-2xl shadow-sm">
                  <Plus className="w-4 h-4 mr-1.5" />Nuevo
                </Button>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <p className="text-sm text-amber-800 font-medium">
                  Catálogo completo — aparecen <strong>todos</strong> los kits guardados, incluidos los quitados del Historial.
                </p>
              </div>

              {isLoading && <><Skeleton className="h-20 w-full rounded-2xl" /><Skeleton className="h-20 w-full rounded-2xl" /><Skeleton className="h-20 w-full rounded-2xl" /></>}
              {isError && <div className="p-6 text-center text-red-500 font-bold bg-red-50 rounded-2xl border border-red-100">Error al cargar el registro</div>}

              {!isLoading && !isError && (
                filteredRegistry.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {filteredRegistry.map((kit) => (
                      <div
                        key={kit.id}
                        className={`bg-white rounded-2xl p-4 shadow-sm border-l-[5px] border-y border-r border-y-gray-100 border-r-gray-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between ${getStatusBorder(kit.status)} ${kit.archived ? "opacity-70" : ""}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-xs font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">#{kit.id}</span>
                            {getStatusBadge(kit.status)}
                            {kit.archived && (
                              <span className="text-xs bg-gray-100 text-gray-500 border border-gray-200 px-2 py-0.5 rounded-full font-medium">Archivado</span>
                            )}
                          </div>
                          <p className="font-bold text-gray-800 truncate">{kit.name}</p>
                          {kit.boxType && <p className="text-xs text-gray-400 mt-0.5">{kit.boxType.name}</p>}
                          {kit.kitCode && <p className="text-xs font-mono text-amber-700 mt-0.5">Código: {kit.kitCode}</p>}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button size="sm" variant="outline" className="border-amber-200 text-amber-700 hover:bg-amber-50 font-bold rounded-xl h-9 px-3 text-xs" onClick={() => navigate(`/kit/${kit.id}/edit`)}>
                            <Pencil className="w-3.5 h-3.5 mr-1.5" />Editar
                          </Button>
                          <HardDeleteButton id={kit.id} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-14 bg-white rounded-3xl border border-gray-100 shadow-sm">
                    <BookOpen className="w-14 h-14 mx-auto mb-3 text-gray-300" />
                    <p className="text-lg font-medium text-gray-500">
                      {regSearch ? `Sin resultados para "${regSearch}"` : "El registro está vacío"}
                    </p>
                    <Button onClick={() => navigate("/kits/new")} className="mt-5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-full px-8">
                      <Plus className="w-4 h-4 mr-2" />Crear el primer kit
                    </Button>
                  </div>
                )
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
