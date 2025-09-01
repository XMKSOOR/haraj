import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

// Layout Components
import Layout from './components/Layout/Layout';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';

// Page Components
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CategoriesPage from './pages/CategoriesPage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import ProfilePage from './pages/Profile/ProfilePage';
import MyProductsPage from './pages/Profile/MyProductsPage';
import FavoritesPage from './pages/Profile/FavoritesPage';
import CreateProductPage from './pages/Products/CreateProductPage';
import EditProductPage from './pages/Products/EditProductPage';
import UserProfilePage from './pages/UserProfilePage';
import NotFoundPage from './pages/NotFoundPage';

// Protected Route Component
import ProtectedRoute from './components/Auth/ProtectedRoute';

// Context
import { useLanguage } from './contexts/LanguageContext';

const App: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <>
      <Helmet>
        <html dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} />
        <title>{t('app.title')} - {t('app.description')}</title>
        <meta name="description" content={t('app.description')} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content={t('app.title')} />
        <meta property="og:description" content={t('app.description')} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={t('app.title')} />
        <meta name="twitter:description" content={t('app.description')} />
      </Helmet>

      <Layout>
        <Header />
        
        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:slug" element={<CategoriesPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/users/:id" element={<UserProfilePage />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Protected Routes */}
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
            
            <Route path="/my-products" element={
              <ProtectedRoute>
                <MyProductsPage />
              </ProtectedRoute>
            } />
            
            <Route path="/favorites" element={
              <ProtectedRoute>
                <FavoritesPage />
              </ProtectedRoute>
            } />
            
            <Route path="/products/create" element={
              <ProtectedRoute>
                <CreateProductPage />
              </ProtectedRoute>
            } />
            
            <Route path="/products/:id/edit" element={
              <ProtectedRoute>
                <EditProductPage />
              </ProtectedRoute>
            } />
            
            {/* 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        
        <Footer />
      </Layout>
    </>
  );
};

export default App;

