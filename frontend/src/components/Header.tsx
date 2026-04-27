"use client"
import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-cream/90 backdrop-blur-md border-b border-dusty-rose/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="font-serif text-2xl text-taupe-dark tracking-wide font-bold">
              Gris Rolim
              <span className="block text-xs font-sans tracking-[0.2em] text-taupe-light mt-1">PSICÓLOGA</span>
            </Link>
          </div>
          <nav className="hidden md:flex space-x-8 items-center">
            <Link href="#inicio" className="text-taupe-dark hover:text-taupe-light transition-colors font-medium">Início</Link>
            <Link href="#servicos" className="text-taupe-dark hover:text-taupe-light transition-colors font-medium">Serviços</Link>
            <Link href="#sobre" className="text-taupe-dark hover:text-taupe-light transition-colors font-medium">Sobre</Link>
            <Link href="#contato" className="text-taupe-dark hover:text-taupe-light transition-colors font-medium">Contato</Link>
            <Link href="/login" className="bg-taupe-dark text-cream px-6 py-2 rounded-full font-medium tracking-wide hover:bg-taupe-light transition-all shadow-sm hover:shadow hover:-translate-y-0.5">Entrar</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
