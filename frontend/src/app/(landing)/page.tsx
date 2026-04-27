import Image from 'next/image';
import { ArrowRight, MessageCircle } from 'lucide-react';

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section id="inicio" className="min-h-[85vh] flex items-center pt-20 overflow-hidden relative">
        {/* Abstract Background Element */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-dusty-rose/30 rounded-l-[100px] -z-10" />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 py-12">
            <div className="inline-block">
              <span className="text-taupe-dark uppercase tracking-widest text-sm font-semibold mb-2 block">
                Equilíbrio e bem-estar
              </span>
              <div className="h-0.5 w-12 bg-taupe-dark"></div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-taupe-dark leading-tight">
              Gris Rolim
            </h1>
            
            <p className="text-xl md:text-2xl text-taupe-text/80 max-w-lg leading-relaxed">
              Transformando caminhos através do autoconhecimento e da escuta ética e acolhedora.
            </p>
            
            <div className="pt-4">
              <a 
                href="#contato"
                className="inline-flex items-center space-x-2 bg-taupe-dark text-cream px-8 py-4 rounded-full font-medium tracking-wide hover:bg-taupe-light transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-1"
              >
                <span>Agendar Consulta</span>
                <ArrowRight size={20} />
              </a>
            </div>
          </div>
          
          <div className="relative h-[600px] w-full hidden md:block">
            <div className="absolute inset-0 bg-dusty-rose rounded-t-full rounded-b-[40%] overflow-hidden shadow-2xl border-4 border-white/50 transform rotate-[-2deg] transition-transform hover:rotate-0 duration-700">
               <Image 
                 src="/images/hero.png" 
                 alt="Gris Rolim Psicóloga" 
                 fill
                 className="object-cover object-center scale-105"
                 priority
               />
            </div>
          </div>
        </div>
      </section>

      {/* Serviços Section */}
      <section id="servicos" className="py-24 bg-white relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-serif font-bold text-taupe-dark mb-6">Modalidades de Atendimento</h2>
            <div className="h-1 w-20 bg-dusty-rose mx-auto rounded-full"></div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Serviço 1 */}
            <div className="bg-cream p-8 rounded-3xl text-center group hover:-translate-y-2 transition-transform duration-300 shadow-sm hover:shadow-md border border-dusty-rose/20">
              <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-white shadow-inner mb-6 relative">
                 <Image src="/images/terapia-individual.png" alt="Psicoterapia Individual" fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <h3 className="text-xl font-bold text-taupe-dark mb-4 group-hover:text-taupe-light transition-colors">Psicoterapia Individual</h3>
              <p className="text-sm text-taupe-text/80 leading-relaxed">
                Espaço seguro para explorar emoções e pensamentos em busca de autoconhecimento.
              </p>
            </div>

            {/* Serviço 2 */}
            <div className="bg-cream p-8 rounded-3xl text-center group hover:-translate-y-2 transition-transform duration-300 shadow-sm hover:shadow-md border border-dusty-rose/20">
              <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-white shadow-inner mb-6 relative">
                 <Image src="/images/terapia-casal.png" alt="Terapia de Casal" fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <h3 className="text-xl font-bold text-taupe-dark mb-4 group-hover:text-taupe-light transition-colors">Terapia de Casal</h3>
              <p className="text-sm text-taupe-text/80 leading-relaxed">
                Auxílio na comunicação e resolução de conflitos, fortalecendo os vínculos.
              </p>
            </div>

            {/* Serviço 3 */}
            <div className="bg-cream p-8 rounded-3xl text-center group hover:-translate-y-2 transition-transform duration-300 shadow-sm hover:shadow-md border border-dusty-rose/20">
              <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-white shadow-inner mb-6 relative">
                 <Image src="/images/orientacao-profissional.png" alt="Orientação Profissional" fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <h3 className="text-xl font-bold text-taupe-dark mb-4 group-hover:text-taupe-light transition-colors">Orientação Profissional</h3>
              <p className="text-sm text-taupe-text/80 leading-relaxed">
                Suporte especializado para momentos de transição de carreira ou escolha profissional.
              </p>
            </div>

            {/* Serviço 4 */}
            <div className="bg-cream p-8 rounded-3xl text-center group hover:-translate-y-2 transition-transform duration-300 shadow-sm hover:shadow-md border border-dusty-rose/20">
              <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-white shadow-inner mb-6 relative">
                 <Image src="/images/atendimento-online.png" alt="Atendimento Online" fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <h3 className="text-xl font-bold text-taupe-dark mb-4 group-hover:text-taupe-light transition-colors">Atendimento Online</h3>
              <p className="text-sm text-taupe-text/80 leading-relaxed">
                A mesma eficácia da terapia presencial, com a flexibilidade de onde você estiver.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sobre Section */}
      <section id="sobre" className="py-24 bg-cream">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[40px] p-10 md:p-16 shadow-xl border border-dusty-rose/30 grid md:grid-cols-5 gap-12 items-center">
            
            <div className="md:col-span-2 relative hidden md:block">
              <div className="aspect-[4/5] bg-dusty-rose rounded-[30px] overflow-hidden shadow-inner relative transform -rotate-3 transition-transform hover:rotate-0 duration-500">
                <Image 
                  src="/images/hero.png" 
                  alt="Gris Rolim" 
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-3 space-y-6">
              <h2 className="text-4xl font-serif font-bold text-taupe-dark">
                Olá, eu sou a Gris Rolim
              </h2>
              
              <div className="space-y-4 text-taupe-text/90 leading-relaxed text-lg">
                <p>
                  Minha jornada na psicologia é guiada pela crença de que o autoconhecimento não tem prazo de validade. Como psicóloga e mãe depois dos 40, compreendo profundamente que a idade é relativa para quem se propõe a entender os processos da mente.
                </p>
                <p>
                  Meu objetivo é oferecer um espaço de escuta ética e acolhedora, onde você possa explorar sua história com liberdade. Acredito que cada fase da vida traz novos desafios e oportunidades de ressignificação, e estou aqui para caminhar ao seu lado nessa descoberta.
                </p>
              </div>

              <div className="pt-6">
                 <a 
                  href="https://wa.me/5551996381477?text=Olá%20Gris,%20gostaria%20de%20começar%20minha%20jornada."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-3 text-taupe-dark font-bold hover:text-taupe-light transition-colors border-b-2 border-taupe-dark hover:border-taupe-light pb-1"
                >
                  <MessageCircle size={24} />
                  <span>Conversar pelo WhatsApp</span>
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Canais de Atendimento Section */}
      <section id="contato" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif font-bold text-taupe-dark mb-4">Canais de Atendimento</h2>
            <p className="text-lg text-taupe-text/80">Escolha a forma mais confortável para você iniciar sua jornada.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            
            <a 
              href="https://wa.me/5551996381477?text=Olá%20Gris,%20gostaria%20de%20saber%20mais%20sobre%20as%20consultas." 
              target="_blank"
              rel="noopener noreferrer"
              className="bg-cream rounded-3xl p-8 flex flex-col items-center text-center group hover:bg-dusty-rose/30 transition-all duration-300 border border-transparent hover:border-dusty-rose"
            >
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm text-[#25D366] mb-6 group-hover:scale-110 transition-transform">
                <MessageCircle size={32} />
              </div>
              <h3 className="text-2xl font-bold text-taupe-dark mb-3">WhatsApp</h3>
              <p className="text-taupe-text/80 mb-6 flex-grow">
                Agende sua consulta ou tire dúvidas de forma rápida e direta.
              </p>
              <span className="text-taupe-dark font-bold uppercase tracking-wider text-sm border-b-2 border-taupe-dark pb-1 group-hover:text-taupe-light group-hover:border-taupe-light transition-colors">
                Enviar Mensagem
              </span>
            </a>

            <a 
              href="https://www.instagram.com/grisrolim.psi/" 
              target="_blank"
              rel="noopener noreferrer"
              className="bg-cream rounded-3xl p-8 flex flex-col items-center text-center group hover:bg-dusty-rose/30 transition-all duration-300 border border-transparent hover:border-dusty-rose"
            >
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm text-[#E1306C] mb-6 group-hover:scale-110 transition-transform">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </div>
              <h3 className="text-2xl font-bold text-taupe-dark mb-3">Instagram</h3>
              <p className="text-taupe-text/80 mb-6 flex-grow">
                Acompanhe conteúdos diários sobre saúde mental e bem-estar.
              </p>
              <span className="text-taupe-dark font-bold uppercase tracking-wider text-sm border-b-2 border-taupe-dark pb-1 group-hover:text-taupe-light group-hover:border-taupe-light transition-colors">
                Seguir Perfil
              </span>
            </a>

          </div>
        </div>
      </section>
    </>
  );
}
