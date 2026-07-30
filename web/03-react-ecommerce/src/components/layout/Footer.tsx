import { Link } from 'react-router-dom'
import { Category } from '@/types'

export function Footer() {
  const categories = Object.values(Category)

  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl mb-3">
              <span className="text-2xl">🛍️</span>
              <span>TechMart</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Toko online pilihan untuk produk elektronik, fashion, buku, dan
              kebutuhan rumah berkualitas tinggi dengan harga terbaik.
            </p>
          </div>

          {/* Kategori */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Kategori
            </h3>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/products?category=${cat}`}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Informasi
            </h3>
            <ul className="space-y-2">
              {['Tentang Kami', 'Blog', 'Karir', 'Press'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-slate-400 cursor-default">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bantuan */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Bantuan
            </h3>
            <ul className="space-y-2">
              {['FAQ', 'Pengiriman', 'Pengembalian', 'Kontak'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-slate-400 cursor-default">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} TechMart. Dibuat dengan ❤️ untuk Pare Labs Bootcamp.
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>React 18</span>
            <span>·</span>
            <span>TypeScript</span>
            <span>·</span>
            <span>Tailwind CSS</span>
            <span>·</span>
            <span>Zustand</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
