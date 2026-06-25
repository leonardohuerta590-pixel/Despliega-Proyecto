import { useState } from "react";
import { useLogin } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import wurthLogo from "@assets/IMG-20260614-WA0010_1781577801184.jpg";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const loginMutation = useLogin();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    loginMutation.mutate(
      { data: { username, password } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["getMe"] });
          setLocation("/dashboard");
        },
        onError: (err: any) => {
          setError(err?.data?.error ?? "Credenciales inválidas");
        },
      },
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-red-700 via-red-600 to-red-800 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full border-2 border-white"
              style={{ width: `${80 + i * 45}px`, height: `${80 + i * 45}px`, top: `${8 + i * 8}%`, left: `${4 + i * 4}%`, opacity: 0.5 - i * 0.04 }}
            />
          ))}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-black/30" />
        <div className="relative text-center text-white px-10">
          <div className="text-7xl mb-6">📦</div>
          <h1 className="text-4xl font-extrabold mb-3 drop-shadow">Kit Maker</h1>
          <p className="text-xl font-medium opacity-90 leading-relaxed">Sistema de armado de kits<br />para almacén</p>
          <div className="mt-8 inline-block bg-white/10 border border-white/20 rounded-2xl px-6 py-2">
            <span className="text-sm font-semibold tracking-widest uppercase opacity-80">Würth México</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-gray-50 px-6 py-12">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <img src={wurthLogo} alt="Würth México" className="h-24 w-24 object-contain rounded-2xl shadow-lg" />
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-1 text-center">Bienvenido</h2>
            <p className="text-gray-500 text-sm text-center mb-7">Inicia sesión para continuar</p>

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
                  placeholder="tu_usuario"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contraseña</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-gray-50"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold py-3.5 rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed text-sm"
              >
                {loginMutation.isPending ? "Iniciando sesión…" : "Iniciar sesión"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              ¿No tienes cuenta?{" "}
              <a href="/register" onClick={(e) => { e.preventDefault(); setLocation("/register"); }} className="text-red-600 font-semibold hover:underline">
                Regístrate
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
