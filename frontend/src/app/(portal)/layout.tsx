import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream/50 flex">
      {/* Sidebar fixo à esquerda */}
      <Sidebar />
      
      {/* Área Principal empurrada para o lado para acomodar o sidebar de 64 (16rem/256px) */}
      <div className="ml-64 flex-1 flex flex-col min-h-screen">
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
