import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuthStore } from '../../store/authStore'; 
import { toast } from 'react-hot-toast'; 

export function Header() {
  // CORRECCIÓN CLAVE AQUÍ: Seleccionar user y logout directamente para evitar recrear el objeto en cada render.
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout(); 
      toast.success('Logged out successfully!');
      navigate('/'); 
    } catch (error: any) {
      toast.error(error.message || 'Logout failed.');
    }
  };

  return (
    <header className="bg-white shadow-sm py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-gray-900">
          StyleHub
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex space-x-8">
          <Link to="/products" className="text-gray-600 hover:text-gray-900 font-medium">
            Products
          </Link>
          <Link to="/categories" className="text-gray-600 hover:text-gray-900 font-medium">
            Categories
          </Link>
          <Link to="/about" className="text-gray-600 hover:text-gray-900 font-medium">
            About
          </Link>
        </nav>

        {/* Right Section: Auth & Cart */}
        <div className="flex items-center space-x-4">
          {user ? (
            // Si el usuario está logueado
            <div className="flex items-center space-x-4">
              <Link to="/profile" className="flex items-center text-gray-600 hover:text-gray-900 font-medium">
                <User className="h-5 w-5 mr-1" />
                {user.email || 'Profile'} 
              </Link>
              <Button onClick={handleLogout} variant="outline">
                Sign Out
              </Button>
            </div>
          ) : (
            // Si el usuario no está logueado
            <>
              <Link to="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button>Sign Up</Button>
              </Link>
            </>
          )}

          {/* Cart Icon */}
          <Link to="/cart" className="relative p-2 rounded-full hover:bg-gray-100 transition-colors">
            <ShoppingCart className="h-6 w-6 text-gray-600" />
          </Link>
        </div>
      </div>
    </header>
  );
}
