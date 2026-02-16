import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  LogOut, 
  ArrowLeft, 
  Loader2, 
  X,
  Check,
  Image as ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const categories = [
  { id: 'parrilla', label: 'Parrilla' },
  { id: 'comidas_caseras', label: 'Comidas Caseras' },
  { id: 'postres', label: 'Postres' },
  { id: 'bebidas', label: 'Bebidas' },
];

const AdminDashboard = () => {
  const { token, user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'parrilla',
    price: '',
    image_url: '',
    available: true
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated()) {
      navigate('/admin/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (token) {
      fetchMenuItems();
    }
  }, [token]);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get(`${API}/menu`);
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu:', error);
      toast.error('Error al cargar el menú');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Sesión cerrada');
    navigate('/');
  };

  const openCreateModal = () => {
    setSelectedItem(null);
    setFormData({
      name: '',
      description: '',
      category: 'parrilla',
      price: '',
      image_url: '',
      available: true
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price.toString(),
      image_url: item.image_url,
      available: item.available
    });
    setModalOpen(true);
  };

  const openDeleteDialog = (item) => {
    setSelectedItem(item);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.price || !formData.image_url) {
      toast.error('Por favor complete todos los campos');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price)
      };

      if (selectedItem) {
        // Update
        await axios.put(`${API}/menu/${selectedItem.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Plato actualizado correctamente');
      } else {
        // Create
        await axios.post(`${API}/menu`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Plato creado correctamente');
      }
      
      setModalOpen(false);
      fetchMenuItems();
    } catch (error) {
      console.error('Error saving item:', error);
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    
    try {
      await axios.delete(`${API}/menu/${selectedItem.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Plato eliminado correctamente');
      setDeleteDialogOpen(false);
      fetchMenuItems();
    } catch (error) {
      console.error('Error deleting item:', error);
      toast.error('Error al eliminar');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await axios.patch(`${API}/menu/${item.id}/toggle-availability`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(item.available ? 'Plato marcado como agotado' : 'Plato disponible nuevamente');
      fetchMenuItems();
    } catch (error) {
      console.error('Error toggling availability:', error);
      toast.error('Error al cambiar disponibilidad');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F9F9F7] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#D35400]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F7]">
      {/* Header */}
      <header className="dashboard-header sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-[#4A4A4A] hover:text-[#D35400]" data-testid="dashboard-back">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#1A1A1A]">
                  Panel de Administración
                </h1>
                <p className="font-body text-sm text-[#71717a] hidden sm:block">
                  {user?.email}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              <Button
                onClick={openCreateModal}
                className="btn-primary rounded-sm action-btn"
                data-testid="add-item-btn"
              >
                <Plus className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Agregar Plato</span>
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="border-stone-300 action-btn"
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Salir</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[#D35400]" />
            </div>
          ) : menuItems.length === 0 ? (
            <div className="text-center py-16" data-testid="empty-menu">
              <p className="font-body text-[#4A4A4A] mb-4">No hay platos en el menú</p>
              <Button onClick={openCreateModal} className="btn-primary rounded-sm">
                <Plus className="w-4 h-4 mr-2" />
                Agregar Primer Plato
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="block sm:hidden space-y-4" data-testid="mobile-menu-list">
                {menuItems.map(item => (
                  <div 
                    key={item.id} 
                    className="bg-white border border-stone-200 rounded-sm p-4"
                    data-testid={`admin-item-${item.id}`}
                  >
                    <div className="flex gap-4">
                      <img 
                        src={item.image_url} 
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-sm flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-heading font-bold text-[#1A1A1A] truncate">
                          {item.name}
                        </h3>
                        <p className="font-accent text-[#D35400] font-bold">
                          ${item.price.toLocaleString('es-AR')}
                        </p>
                        <p className="font-body text-xs text-[#71717a] capitalize">
                          {item.category.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-stone-100">
                      <div className="flex items-center gap-2">
                        <Switch 
                          checked={item.available}
                          onCheckedChange={() => toggleAvailability(item)}
                          data-testid={`toggle-available-${item.id}`}
                        />
                        <span className="font-body text-sm text-[#4A4A4A]">
                          {item.available ? 'Disponible' : 'Agotado'}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(item)}
                          className="action-btn"
                          data-testid={`edit-${item.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDeleteDialog(item)}
                          className="action-btn text-red-600 hover:text-red-700 hover:bg-red-50"
                          data-testid={`delete-${item.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-x-auto bg-white border border-stone-200 rounded-sm" data-testid="desktop-menu-table">
                <table className="w-full">
                  <thead className="bg-[#F9F9F7] border-b border-stone-200">
                    <tr>
                      <th className="font-body text-left p-4">Imagen</th>
                      <th className="font-body text-left p-4">Nombre</th>
                      <th className="font-body text-left p-4">Categoría</th>
                      <th className="font-body text-left p-4">Precio</th>
                      <th className="font-body text-left p-4">Disponible</th>
                      <th className="font-body text-right p-4">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map(item => (
                      <tr key={item.id} className="border-b border-stone-100 last:border-b-0" data-testid={`admin-row-${item.id}`}>
                        <td className="p-4">
                          <img 
                            src={item.image_url} 
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-sm"
                          />
                        </td>
                        <td className="p-4">
                          <div>
                            <p className="font-heading font-bold text-[#1A1A1A]">{item.name}</p>
                            <p className="font-body text-sm text-[#71717a] truncate max-w-xs">
                              {item.description}
                            </p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-body text-[#4A4A4A] capitalize">
                            {item.category.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="font-accent text-[#D35400] font-bold">
                            ${item.price.toLocaleString('es-AR')}
                          </span>
                        </td>
                        <td className="p-4">
                          <Switch 
                            checked={item.available}
                            onCheckedChange={() => toggleAvailability(item)}
                            data-testid={`toggle-available-${item.id}`}
                          />
                        </td>
                        <td className="p-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditModal(item)}
                              data-testid={`edit-${item.id}`}
                            >
                              <Pencil className="w-4 h-4 mr-1" />
                              Editar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDeleteDialog(item)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              data-testid={`delete-${item.id}`}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Eliminar
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Create/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {selectedItem ? 'Editar Plato' : 'Agregar Nuevo Plato'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4" data-testid="item-form">
            <div className="space-y-2">
              <Label htmlFor="name" className="font-body font-semibold">Nombre</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Ej: Asado de Tira"
                className="form-input"
                data-testid="form-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="font-body font-semibold">Descripción</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Descripción del plato..."
                className="form-input min-h-[80px]"
                data-testid="form-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category" className="font-body font-semibold">Categoría</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({...formData, category: value})}
                >
                  <SelectTrigger data-testid="form-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price" className="font-body font-semibold">Precio ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  placeholder="Ej: 5500"
                  className="form-input"
                  data-testid="form-price"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image_url" className="font-body font-semibold">URL de Imagen</Label>
              <div className="flex gap-2">
                <Input
                  id="image_url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  placeholder="https://..."
                  className="form-input flex-1"
                  data-testid="form-image-url"
                />
              </div>
              {formData.image_url && (
                <div className="mt-2 relative">
                  <img 
                    src={formData.image_url} 
                    alt="Preview"
                    className="w-full h-32 object-cover rounded-sm border border-stone-200"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Switch 
                checked={formData.available}
                onCheckedChange={(checked) => setFormData({...formData, available: checked})}
                data-testid="form-available"
              />
              <Label className="font-body">Disponible</Label>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                data-testid="form-cancel"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="btn-primary rounded-sm"
                disabled={saving}
                data-testid="form-submit"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Guardando...
                  </>
                ) : selectedItem ? (
                  'Actualizar'
                ) : (
                  'Crear'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">¿Eliminar este plato?</AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              Esta acción no se puede deshacer. El plato "{selectedItem?.name}" será eliminado permanentemente del menú.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="delete-cancel">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
              data-testid="delete-confirm"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminDashboard;
