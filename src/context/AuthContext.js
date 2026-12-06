// Giriş yapan kullanıcının bilgisini bütün ekranlarla paylaşmak için Context kullanıyoruz.
// Böylece her ekrana "user" bilgisini tek tek göndermemize gerek kalmıyor.

import { createContext, useContext, useEffect, useState } from 'react';
import { initializeData } from '../services/storage';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Uygulama açılınca: örnek verileri hazırla, daha önce giriş yapan kullanıcıyı yükle
  useEffect(() => {
    async function loadApp() {
      await initializeData();
      const savedUser = await authService.getCurrentUser();
      setUser(savedUser);
      setIsLoading(false);
    }
    loadApp();
  }, []);

  async function login(email, password) {
    const loggedInUser = await authService.login(email, password);
    setUser(loggedInUser);
  }

  async function register(formData) {
    const newUser = await authService.register(formData);
    setUser(newUser);
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  async function updateProfile(formData) {
    const updatedUser = await authService.updateProfile(user.id, formData);
    setUser(updatedUser);
  }

  const value = { user, isLoading, login, register, logout, updateProfile };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Ekranlarda kullanım: const { user, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
