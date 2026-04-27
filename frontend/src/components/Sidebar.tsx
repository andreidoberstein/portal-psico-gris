"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  CircleDollarSign, 
  FileText, 
  LogOut 
} from "lucide-react";
import { fetchApi } from "@/lib/api";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Pacientes", href: "/patients", icon: Users },
  { name: "Agenda", href: "/agenda", icon: Calendar },
  { name: "Financeiro", href: "/financial", icon: CircleDollarSign },
  { name: "Prontuários", href: "/records", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex bg-taupe-dark text-cream w-64 flex-col fixed inset-y-0 h-screen shadow-2xl z-50">
      
      {/* Branding */}
      <div className="p-8 border-b border-cream/10">
        <h2 className="font-serif text-3xl font-bold tracking-wide">
          Gris Rolim
        </h2>
        <span className="block text-xs font-sans tracking-[0.2em] text-dusty-rose mt-1">PORTAL CLÍNICO</span>
      </div>

      {/* Navegação */}
      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto custom-scrollbar">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? "bg-cream text-taupe-dark font-semibold shadow-md" 
                  : "text-cream/80 hover:bg-taupe-light/30 hover:text-white"
              }`}
            >
              <Icon size={20} className={`${isActive ? "text-taupe-dark" : "text-cream/70 group-hover:text-white"} transition-colors`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-cream/10">
        <button
          onClick={async () => {
            try {
              await fetchApi("/auth/logout", { method: "POST" });
              window.location.href = "/";
            } catch (error) {
              console.error("Erro ao sair:", error);
              window.location.href = "/";
            }
          }}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-dusty-rose hover:bg-red-500/10 hover:text-red-300 transition-colors group"
        >
          <LogOut size={20} className="text-dusty-rose group-hover:text-red-400 transition-colors" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
}
