"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await fetchApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: username, password }),
      });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro ao conectar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center items-center p-4">
      {/* Voltar para Início */}
      <div className="absolute top-8 left-8">
        <Link href="/" className="inline-flex items-center space-x-2 text-taupe-dark hover:text-taupe-light transition-colors">
          <ArrowLeft size={20} />
          <span>Voltar para o site</span>
        </Link>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl p-10 shadow-xl border border-dusty-rose/30">
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl font-bold text-taupe-dark mb-2">Portal Interno</h1>
          <p className="text-sm text-taupe-text/80">Acesso à área restrita da clínica.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-taupe-dark mb-2" htmlFor="username">
              E-mail
            </label>
            <input
              id="username"
              type="email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-dusty-rose/50 bg-cream/30 focus:outline-none focus:ring-2 focus:ring-taupe-light focus:border-transparent transition-all"
              placeholder="exemplo@clinic.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-taupe-dark mb-2" htmlFor="password">
              Senha
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-dusty-rose/50 bg-cream/30 focus:outline-none focus:ring-2 focus:ring-taupe-light focus:border-transparent transition-all"
              placeholder="Digite sua senha"
              required
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm font-medium text-center bg-red-50 p-3 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-taupe-dark text-cream py-3 rounded-xl font-bold tracking-wide hover:bg-taupe-light active:bg-taupe-dark transition-all shadow-md hover:shadow-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Autenticando..." : "Acessar Plataforma"}
          </button>
        </form>
      </div>
    </div>
  );
}
