import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, ArrowLeft, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const categories = [
  { id: 'all', label: 'Todos' },
  { id: 'parrilla', label: 'Parrilla' },
  { id: 'comidas_caseras', label: 'Comidas Caseras' },
  { id: 'postres', label: 'Postres' },
  { id: 'bebidas', label: 'Bebidas' },
];

const MenuCard = ({ item }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div 
      className={`menu-card bg-white border border-stone-200 rounded-sm overflow-hidden relative ${!item.available ? 'opacity-75' : ''}`}
      data-testid={`menu-item-${item.id}`}
    >
      {/* Image */}
      <div className="relative h-48 sm:h-56 overflow-hidden bg-[#F2F0E9]">
        {!imageLoaded && <div className="absolute inset-0 img-placeholder" />}
        <img 
          src={item.image_url}
          alt={item.name}
          className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
        />
        {!item.available && (
          <div className="sold-out-overlay">
            <span className="sold-out-badge">Agotado</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-[#1A1A1A] leading-tight">
            {item.name}
          </h3>
        </div>
        <p className="font-body text-[#4A4A4A] text-sm mb-4 line-clamp-2">
          {item.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="price-tag" data-testid={`price-${item.id}`}>
            ${item.price.toLocaleString('es-AR')}
          </span>
          <span className={`text-xs font-body px-2 py-1 rounded-sm ${item.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {item.available ? 'Disponible' : 'Agotado'}
          </span>
        </div>
      </div>
    </div>
  );
};

const MenuPage = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchMenuItems();
  }, []);

  useEffect(() => {
    if (activeCategory === 'all') {
      setFilteredItems(menuItems.filter(item => item.available));
    } else {
      setFilteredItems(menuItems.filter(item => item.category === activeCategory && item.available));
    }
  }, [activeCategory, menuItems]);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get(`${API}/menu`);
      setMenuItems(response.data);
      setFilteredItems(response.data.filter(item => item.available));
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-2 text-[#4A4A4A] hover:text-[#D35400]" data-testid="back-home">
                <ArrowLeft className="w-5 h-5" />
                <span className="hidden sm:inline font-body">Volver</span>
              </Link>
              <span className="font-heading text-xl sm:text-2xl font-bold text-[#1A1A1A]">
                La Carta
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <a 
                href="tel:3534521525" 
                className="flex items-center gap-2 font-body font-bold text-[#D35400]"
                data-testid="menu-phone"
              >
                <Phone className="w-4 h-4" />
                353-4521525
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="menu-mobile-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-stone-200 py-4 px-4">
            <a 
              href="tel:3534521525" 
              className="flex items-center justify-center gap-2 font-body font-bold text-[#D35400]"
              data-testid="menu-mobile-phone"
            >
              <Phone className="w-5 h-5" />
              353-4521525
            </a>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="pt-24 sm:pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Title */}
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1A1A1A] mb-4">
              Nuestro Menú
            </h1>
            <p className="font-body text-[#4A4A4A] text-base sm:text-lg max-w-2xl mx-auto">
              Descubrí todos nuestros platos preparados con ingredientes frescos y la tradición de más de 60 años
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-8 sm:mb-12" data-testid="category-filters">
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`filter-tab font-body text-sm sm:text-base ${activeCategory === cat.id ? 'active' : 'text-[#4A4A4A]'}`}
                onClick={() => setActiveCategory(cat.id)}
                data-testid={`filter-${cat.id}`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          {loading ? (
            <div className="menu-grid" data-testid="menu-loading">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white border border-stone-200 rounded-sm overflow-hidden">
                  <div className="h-48 sm:h-56 img-placeholder" />
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="h-6 bg-stone-200 rounded w-3/4" />
                    <div className="h-4 bg-stone-200 rounded w-full" />
                    <div className="h-4 bg-stone-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="menu-grid" data-testid="menu-grid">
              {filteredItems.map(item => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16" data-testid="menu-empty">
              <p className="font-body text-[#4A4A4A] text-lg">
                No hay platos disponibles en esta categoría
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#1A1A1A] text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-heading text-xl font-bold mb-2">Comedor Torino</p>
          <p className="font-body text-white/70 mb-4">La Rioja 1266, Villa María</p>
          <a href="tel:3534521525" className="font-body text-[#D35400] font-bold">
            353-4521525
          </a>
        </div>
      </footer>
    </div>
  );
};

export default MenuPage;
