import { useState } from "react";
import { useRegister } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import wurthLogo from "@assets/IMG-20260614-WA0010_1781577801184.jpg";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const registerMutation = useRegister();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    registerMutation.mutate(
      { data: { username, password } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["getMe"] });
          setLocation("/dashboard");
        },
        onError: (err: any) => {
          setError(err?.data?.error ?? "Error al registrar. Inténtalo de nuevo.");
        },
      },
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-gray-900 via-gray-800 to-black items-center justify-center relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-red-600 rounded-l-none" />
        <div className="absolute inset-0 opacity-10">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full border-2 border-white"
              style={{ width: `${80 + i * 45}px`, height: `${80 + i * 45}px`, top: `${8 + i * 8}%`, left: `${8 + i * 5}%`, opacity: 0.4 - i * 0.03 }}
            />
          ))}
        </div>
        <div className="relative text-center text-white px-10">
          <div className="text-7xl mb-6">🚀</div>
          <h1 className="text-4xl font-extrabold mb-3 drop-shadow">Únete al equipo</h1>
          <p className="text-xl font-medium opacity-80 leading-relaxed">Crea tu cuenta y empieza<br />a armar kits hoy</p>
          <div className="mt-8 inline-block bg-red-600/20 border border-red-500/40 rounded-2xl px-6 py-2">
            <span className="text-sm font-semibold tracking-widest uppercase text-red-300">Würth México</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-gray-50 px-6 py-12">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <img src={wurthLogo} alt="Würth México" className="h-24 w-24 object-contain rounded-2xl shadow-lg" />
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-1 text-center">Crear cuenta</h2>
            <p className="text-gray-500 text-sm text-center mb-7">Elige un usuario y contraseña para acceder</p>

            {error && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                <span>⚠️</span>{error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Usuario</label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-gray-50"
                  placeholder="min. 3 caracteres"
                  minLength={3}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contraseña</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-gray-50"
                  placeholder="min. 6 caracteres"
                  minLength={6}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={registerMutation.isPending}
                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3.5 rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed text-sm border-l-4 border-red-600"
              >
                {registerMutation.isPending ? "Creando cuenta…" : "Crear cuenta"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              ¿Ya tienes cuenta?{" "}
              <a href="/login" onClick={(e) => { e.preventDefault(); setLocation("/login"); }} className="text-red-600 font-semibold hover:underline">
                Inicia sesión
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
