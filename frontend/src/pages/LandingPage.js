import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock, Flame, UtensilsCrossed, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const LandingPage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
              <span className="font-heading text-xl sm:text-2xl font-bold text-[#1A1A1A] tracking-tight">
                Comedor Torino
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              <Link to="/menu" className="nav-link font-body font-semibold text-[#4A4A4A] hover:text-[#D35400]" data-testid="nav-menu">
                Menú
              </Link>
              <a href="#ubicacion" className="nav-link font-body font-semibold text-[#4A4A4A] hover:text-[#D35400]" data-testid="nav-location">
                Ubicación
              </a>
              <a 
                href="tel:3534521525" 
                className="flex items-center gap-2 font-body font-bold text-[#D35400]"
                data-testid="nav-phone"
              >
                <Phone className="w-4 h-4" />
                353-4521525
              </a>
              <Link to="/admin/login" data-testid="nav-admin">
                <Button variant="outline" size="sm" className="border-stone-300">
                  Admin
                </Button>
              </Link>
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mobile-menu" data-testid="mobile-menu">
            <nav className="flex flex-col items-center gap-6">
              <Link 
                to="/menu" 
                className="font-heading text-2xl font-bold text-[#1A1A1A]"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-menu"
              >
                Menú
              </Link>
              <a 
                href="#ubicacion" 
                className="font-heading text-2xl font-bold text-[#1A1A1A]"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-location"
              >
                Ubicación
              </a>
              <a 
                href="tel:3534521525" 
                className="flex items-center gap-2 font-body text-xl font-bold text-[#D35400]"
                data-testid="mobile-nav-phone"
              >
                <Phone className="w-5 h-5" />
                353-4521525
              </a>
              <Link 
                to="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-admin"
              >
                <Button variant="outline" className="border-stone-300">
                  Admin
                </Button>
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section 
        className="hero-section relative flex items-center justify-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1627947063935-55577ec3c2e1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2OTV8MHwxfHNlYXJjaHwxfHxhcmdlbnRpbmlhbiUyMGFzYWRvJTIwZ3JpbGwlMjBtZWF0fGVufDB8fHx8MTc3MTI3NjQwMXww&ixlib=rb-4.1.0&q=85')`
        }}
        data-testid="hero-section"
      >
        <div className="hero-overlay absolute inset-0"></div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <p className="font-accent text-[#D35400] text-sm sm:text-base tracking-widest mb-4 uppercase">
            Desde 1964
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight">
            Comedor Torino
          </h1>
          <p className="font-body text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Más de 60 años de trayectoria sirviendo la mejor parrilla y comidas caseras de Villa María
          </p>
          <Link to="/menu" data-testid="hero-cta">
            <Button className="btn-primary px-8 py-6 text-base uppercase tracking-widest rounded-sm">
              Ver Menú Digital
            </Button>
          </Link>
        </div>
      </section>

      {/* Info Section */}
      <section className="py-16 sm:py-24 bg-[#F9F9F7]" data-testid="info-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-4">
              Nuestras Especialidades
            </h2>
            <p className="font-body text-[#4A4A4A] text-base sm:text-lg max-w-2xl mx-auto">
              Tradición, sabor y el calor de una cocina que se hereda de generación en generación
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Viandas Card */}
            <div className="info-card rounded-sm" data-testid="viandas-card">
              <UtensilsCrossed className="info-card-icon" />
              <h3 className="font-heading text-2xl font-bold text-[#1A1A1A] mb-2">
                Viandas Semanales
              </h3>
              <p className="font-body text-[#4A4A4A]">
                Menú variado de comidas caseras para llevar a tu hogar u oficina. 
                Consultá por nuestras opciones semanales.
              </p>
            </div>

            {/* Parrilla Card */}
            <div className="info-card rounded-sm" data-testid="parrilla-card">
              <Flame className="info-card-icon" />
              <h3 className="font-heading text-2xl font-bold text-[#1A1A1A] mb-2">
                Parrilla los Fines de Semana
              </h3>
              <p className="font-body text-[#4A4A4A]">
                <span className="font-bold">Viernes, Sábado y Domingo</span><br />
                Asado, vacío, achuras y todos los cortes preparados a las brasas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section id="ubicacion" className="py-16 sm:py-24 bg-white" data-testid="location-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-6">
                Visitanos
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin className="w-6 h-6 text-[#D35400] flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-body font-bold text-[#1A1A1A] mb-1">Dirección</h4>
                    <p className="font-body text-[#4A4A4A]">
                      La Rioja 1266, Villa María, Córdoba
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="w-6 h-6 text-[#D35400] flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-body font-bold text-[#1A1A1A] mb-1">Teléfono</h4>
                    <a 
                      href="tel:3534521525" 
                      className="font-body text-[#D35400] font-bold hover:underline"
                      data-testid="location-phone"
                    >
                      353-4521525
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Clock className="w-6 h-6 text-[#D35400] flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-body font-bold text-[#1A1A1A] mb-1">Horarios</h4>
                    <p className="font-body text-[#4A4A4A]">
                      Lunes a Viernes: 11:30 - 15:00<br />
                      Sábado y Domingo: 12:00 - 16:00
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Link to="/menu" data-testid="location-cta">
                  <Button className="btn-primary px-6 py-3 rounded-sm uppercase tracking-wider">
                    Ver Menú Completo
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <iframe
                width="100%"
                height="400"
                style={{ border: 0, borderRadius: '2px' }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3386.8!2d-63.248!3d-32.409!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sLa%20Rioja%201266%2C%20Villa%20Mar%C3%ADa%2C%20C%C3%B3rdoba!5e0!3m2!1ses!2sar!4v1"
                title="Ubicación Comedor Torino"
                className="w-full rounded-sm shadow-md"
              />
              <div className="absolute -bottom-4 -left-4 bg-[#D35400] text-white p-4 rounded-sm">
                <p className="font-accent text-sm">Desde</p>
                <p className="font-heading text-2xl font-bold">1964</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" data-testid="footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-heading text-2xl font-bold mb-4">Comedor Torino</h3>
              <p className="font-body text-white/70">
                Más de 60 años sirviendo la mejor comida casera y parrilla de Villa María.
              </p>
            </div>

            <div>
              <h4 className="font-body font-bold mb-4">Contacto</h4>
              <p className="font-body text-white/70 mb-2">La Rioja 1266, Villa María</p>
              <a href="tel:3534521525" className="font-body" data-testid="footer-phone">
                353-4521525
              </a>
            </div>

            <div>
              <h4 className="font-body font-bold mb-4">Navegación</h4>
              <nav className="flex flex-col gap-2">
                <Link to="/" className="font-body text-white/70 hover:text-[#D35400]">
                  Inicio
                </Link>
                <Link to="/menu" className="font-body text-white/70 hover:text-[#D35400]">
                  Menú
                </Link>
                <Link to="/admin/login" className="font-body text-white/70 hover:text-[#D35400]">
                  Admin
                </Link>
              </nav>
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 pt-8 text-center">
            <p className="font-body text-white/50 text-sm">
              © {new Date().getFullYear()} Comedor Torino. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
