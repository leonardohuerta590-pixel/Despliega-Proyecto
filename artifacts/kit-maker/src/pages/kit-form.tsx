import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  useCreateKit,
  useUpdateKit,
  useGetKit,
  getGetKitQueryKey,
  useAddKitProduct,
  useDeleteKitProduct,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Plus, Trash2, PackagePlus, ArrowRight, Save, Tag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { LocationBadge } from "@/components/LocationBadge";

const kitSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  kitCode: z.string().optional(),
  boxType: z.object({
    name: z.string().min(1, "El tipo de caja es requerido"),
    dimensions: z.string().min(1, "Las dimensiones son requeridas"),
    description: z.string().optional(),
  }),
  finalLocation: z.object({
    pasillo: z.string().min(1, "Requerido"),
    rack: z.string().min(1, "Requerido"),
    nivel: z.string().min(1, "Requerido"),
    descripcion: z.string().optional(),
  }),
});

const productSchema = z.object({
  name: z.string().min(1, "Requerido"),
  sku: z.string().min(1, "Requerido"),
  qty: z.coerce.number().min(1, "Min 1"),
  location: z.object({
    pasillo: z.string().min(1, "Requerido"),
    rack: z.string().min(1, "Requerido"),
    nivel: z.string().min(1, "Requerido"),
  }),
});

export default function KitForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const numericId = id ? parseInt(id, 10) : 0;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: kit, isLoading: isLoadingKit } = useGetKit(numericId, {
    query: { enabled: isEdit, queryKey: getGetKitQueryKey(numericId) },
  });

  const createKit = useCreateKit();
  const updateKit = useUpdateKit();
  const addProduct = useAddKitProduct();
  const deleteProduct = useDeleteKitProduct();

  const form = useForm<z.infer<typeof kitSchema>>({
    resolver: zodResolver(kitSchema),
    defaultValues: {
      name: "",
      kitCode: "",
      boxType: { name: "", dimensions: "", description: "" },
      finalLocation: { pasillo: "", rack: "", nivel: "", descripcion: "" },
    },
  });

  const productForm = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "", sku: "", qty: 1,
      location: { pasillo: "", rack: "", nivel: "" },
    },
  });

  useEffect(() => {
    if (isEdit && kit) {
      form.reset({
        name: kit.name,
        kitCode: kit.kitCode ?? "",
        boxType: kit.boxType || { name: "", dimensions: "", description: "" },
        finalLocation: kit.finalLocation || { pasillo: "", rack: "", nivel: "", descripcion: "" },
      });
    }
  }, [kit, isEdit, form]);

  const onSubmitKit = (data: z.infer<typeof kitSchema>) => {
    const flat = {
      name: data.name,
      kitCode: data.kitCode || undefined,
      boxTypeName: data.boxType.name,
      boxTypeDimensions: data.boxType.dimensions,
      boxTypeDescription: data.boxType.description ?? "",
      finalLocationPasillo: data.finalLocation.pasillo,
      finalLocationRack: data.finalLocation.rack,
      finalLocationNivel: data.finalLocation.nivel,
      finalLocationDescripcion: data.finalLocation.descripcion ?? "",
    };
    if (isEdit) {
      updateKit.mutate({ id: numericId, data: flat }, {
        onSuccess: () => {
          toast({ title: "Kit actualizado", description: "El kit se ha actualizado correctamente." });
          navigate("/");
        },
        onError: () => toast({ title: "Error", description: "No se pudo actualizar el kit", variant: "destructive" }),
      });
    } else {
      createKit.mutate({ data: flat }, {
        onSuccess: (newKit) => {
          toast({ title: "Kit creado", description: "Ahora agrega los productos del kit." });
          navigate(`/kit/${newKit.id}/edit`);
        },
        onError: () => toast({ title: "Error", description: "No se pudo crear el kit", variant: "destructive" }),
      });
    }
  };

  const onSubmitProduct = (data: z.infer<typeof productSchema>) => {
    if (!isEdit) return;
    const flat = {
      name: data.name,
      sku: data.sku,
      qty: data.qty,
      locationPasillo: data.location.pasillo,
      locationRack: data.location.rack,
      locationNivel: data.location.nivel,
    };
    addProduct.mutate({ id: numericId, data: flat }, {
      onSuccess: () => {
        toast({ title: "Producto añadido", description: "Se agregó el producto al kit." });
        queryClient.invalidateQueries({ queryKey: getGetKitQueryKey(numericId) });
        productForm.reset();
      },
      onError: () => toast({ title: "Error", description: "No se pudo añadir el producto", variant: "destructive" }),
    });
  };

  const handleDeleteProduct = (productId: number) => {
    deleteProduct.mutate({ id: numericId, productId }, {
      onSuccess: () => {
        toast({ title: "Producto eliminado", description: "Se quitó el producto del kit." });
        queryClient.invalidateQueries({ queryKey: getGetKitQueryKey(numericId) });
      },
      onError: () => toast({ title: "Error", description: "No se pudo eliminar el producto", variant: "destructive" }),
    });
  };

  if (isEdit && isLoadingKit) {
    return <div className="min-h-[100dvh] flex items-center justify-center font-bold text-gray-500">Cargando...</div>;
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 text-foreground flex flex-col pb-24">
      <header className="bg-gradient-to-r from-red-700 to-red-600 text-white py-6 px-6 shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => navigate("/")}>
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl">
            <PackagePlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">{isEdit ? "Editar Kit" : "Nuevo Kit"}</h1>
          <span className="ml-auto text-xs bg-white/10 border border-white/20 rounded-lg px-3 py-1 font-semibold tracking-wide">
            Würth México
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto p-6 flex flex-col gap-8 mt-4">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-100 pb-4">Detalles del Kit</h2>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitKit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-gray-700">Nombre del Kit</FormLabel>
                    <FormControl><Input placeholder="Ej: Kit de Bienvenida" className="h-12 text-base bg-gray-50" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="kitCode" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-gray-700 flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-red-600" />Código del Kit
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: WM-2024-001" className="h-12 text-base bg-red-50/50 border-red-100 focus:border-red-400 font-mono" {...field} />
                    </FormControl>
                    <p className="text-xs text-gray-400 mt-1">Código interno que aparecerá al finalizar el ensamblaje</p>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="bg-red-100 text-red-700 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black">1</span>
                  Tipo de Caja
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="boxType.name" render={({ field }) => (
                    <FormItem><FormLabel>Nombre/Tipo</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="boxType.dimensions" render={({ field }) => (
                    <FormItem><FormLabel>Dimensiones</FormLabel><FormControl><Input className="bg-white" placeholder="Ej: 30x20x10 cm" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="md:col-span-2">
                    <FormField control={form.control} name="boxType.description" render={({ field }) => (
                      <FormItem><FormLabel>Descripción (Opcional)</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="bg-red-100 text-red-700 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black">2</span>
                  Ubicación Final
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <FormField control={form.control} name="finalLocation.pasillo" render={({ field }) => (
                    <FormItem><FormLabel>Pasillo</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="finalLocation.rack" render={({ field }) => (
                    <FormItem><FormLabel>Rack</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="finalLocation.nivel" render={({ field }) => (
                    <FormItem><FormLabel>Nivel</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="col-span-2 md:col-span-4">
                    <FormField control={form.control} name="finalLocation.descripcion" render={({ field }) => (
                      <FormItem><FormLabel>Instrucciones / Descripción</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" size="lg" disabled={createKit.isPending || updateKit.isPending} className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-8 rounded-full shadow-md">
                  <Save className="w-5 h-5 mr-2" />
                  {isEdit ? "Guardar Cambios" : "Guardar Kit"}
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {isEdit && (
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-100 pb-4">Productos del Kit</h2>

            <div className="grid gap-4 mb-8">
              {kit?.products && kit.products.length > 0 ? (
                kit.products.map((p) => (
                  <div key={p.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-xl gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-bold text-red-700">{p.sku}</span>
                        <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded">Cant: {p.qty}</span>
                      </div>
                      <p className="font-medium text-gray-700 mb-2">{p.name}</p>
                      <LocationBadge location={p.location} />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeleteProduct(p.id)}
                      disabled={deleteProduct.isPending}
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                ))
              ) : (
                <div className="text-center p-6 text-gray-400 font-medium">No hay productos en este kit.</div>
              )}
            </div>

            <div className="bg-red-50/40 p-6 rounded-2xl border border-red-100">
              <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" /> Añadir Producto
              </h3>
              <Form {...productForm}>
                <form onSubmit={productForm.handleSubmit(onSubmitProduct)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4">
                      <FormField control={productForm.control} name="sku" render={({ field }) => (
                        <FormItem><FormLabel>SKU</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                    <div className="md:col-span-6">
                      <FormField control={productForm.control} name="name" render={({ field }) => (
                        <FormItem><FormLabel>Nombre</FormLabel><FormControl><Input className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                    <div className="md:col-span-2">
                      <FormField control={productForm.control} name="qty" render={({ field }) => (
                        <FormItem><FormLabel>Cant.</FormLabel><FormControl><Input type="number" min={1} className="bg-white" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                    <FormField control={productForm.control} name="location.pasillo" render={({ field }) => (
                      <FormItem><FormLabel className="text-xs">Pasillo</FormLabel><FormControl><Input className="bg-white h-9" {...field} /></FormControl></FormItem>
                    )} />
                    <FormField control={productForm.control} name="location.rack" render={({ field }) => (
                      <FormItem><FormLabel className="text-xs">Rack</FormLabel><FormControl><Input className="bg-white h-9" {...field} /></FormControl></FormItem>
                    )} />
                    <FormField control={productForm.control} name="location.nivel" render={({ field }) => (
                      <FormItem><FormLabel className="text-xs">Nivel</FormLabel><FormControl><Input className="bg-white h-9" {...field} /></FormControl></FormItem>
                    )} />
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={addProduct.isPending} className="bg-red-600 hover:bg-red-700 text-white font-bold">
                      Añadir Producto
                    </Button>
                  </div>
                </form>
              </Form>
            </div>

            <div className="mt-8 flex justify-end">
              <Button size="lg" onClick={() => navigate(`/kit/${numericId}/assemble`)} className="bg-gray-900 hover:bg-black text-white rounded-full px-8 h-12">
                Iniciar Ensamblaje <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
