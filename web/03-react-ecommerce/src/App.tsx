import { Routes, Route } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CartSidebar } from '@/components/cart/CartSidebar'
import { HomePage } from '@/pages/HomePage'
import { ProductsPage } from '@/pages/ProductsPage'
import { ProductDetailPage } from '@/pages/ProductDetailPage'
import { CartPage } from '@/pages/CartPage'

export default function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          {/* 404 fallback */}
          <Route
            path="*"
            element={
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <div className="text-8xl mb-4">😕</div>
                <h1 className="text-3xl font-bold text-slate-800 mb-2">404 — Halaman tidak ditemukan</h1>
                <p className="text-slate-500 mb-6">URL yang kamu masukkan tidak valid.</p>
                <a href="/" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">
                  ← Kembali ke Beranda
                </a>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
      <CartSidebar />
    </div>
  )
}
