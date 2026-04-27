import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-taupe-dark text-cream pt-16 pb-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          <div>
            <Link href="/" className="font-serif text-3xl tracking-wide font-bold mb-4 block">
              Gris Rolim
              <span className="block text-xs font-sans tracking-[0.2em] text-dusty-rose mt-1">PSICÓLOGA</span>
            </Link>
            <p className="text-dusty-rose text-sm leading-relaxed max-w-sm mt-4">
              Espaço dedicado ao autoconhecimento e bem-estar emocional através da psicologia ética e acolhedora.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-6 tracking-wide">Links Rápidos</h3>
            <ul className="space-y-4">
              <li><Link href="#inicio" className="text-dusty-rose hover:text-white transition-colors">Início</Link></li>
              <li><Link href="#servicos" className="text-dusty-rose hover:text-white transition-colors">Serviços</Link></li>
              <li><Link href="#sobre" className="text-dusty-rose hover:text-white transition-colors">Sobre</Link></li>
              <li><Link href="#contato" className="text-dusty-rose hover:text-white transition-colors">Contato</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-6 tracking-wide">Profissional</h3>
            <p className="text-dusty-rose mb-2">Gris Rolim | Psicóloga</p>
            <p className="text-dusty-rose mb-6">CRP: 00/00000</p>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/grisrolim.psi/" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cream"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="https://wa.me/5551996381477?text=Olá%20Gris,%20gostaria%20de%20saber%20mais%20sobre%20as%20consultas." target="_blank" rel="noopener noreferrer" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
                <MessageCircle size={24} className="text-cream" />
              </a>
            </div>
          </div>

        </div>
        
        <div className="border-t border-white/20 pt-8 mt-8 flex flex-col md:flex-row justify-between items-center text-xs text-dusty-rose">
          <p>© {new Date().getFullYear()} Gris Rolim Psicóloga. Todos os direitos reservados.</p>
          <p className="mt-4 md:mt-0">Desenvolvido por Mourart Marketing (Modelo)</p>
        </div>
      </div>
    </footer>
  );
}
