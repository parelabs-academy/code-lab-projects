import { Category, Product } from '@/types'

export const products: Product[] = [
  // ── Electronics ──────────────────────────────────────────────────────────
  {
    id: 'elec-001',
    name: 'MacBook Pro 14" M3',
    description:
      'Laptop profesional dengan chip Apple M3 yang memberikan performa luar biasa untuk pekerjaan kreatif dan pengembangan software. Layar Liquid Retina XDR 14 inci, baterai hingga 18 jam, dan desain tipis yang elegan.',
    price: 23999000,
    originalPrice: 26999000,
    category: Category.Electronics,
    rating: 4.9,
    reviewCount: 342,
    image: '💻',
    inStock: true,
    tags: ['laptop', 'apple', 'macbook', 'programming', 'creative'],
    isFeatured: true,
  },
  {
    id: 'elec-002',
    name: 'Sony WH-1000XM5',
    description:
      'Headphone over-ear nirkabel terbaik dengan Active Noise Cancellation yang sangat canggih. Kualitas suara Hi-Res, koneksi multipoint, dan daya tahan baterai 30 jam membuatnya sempurna untuk perjalanan jauh.',
    price: 4599000,
    originalPrice: 5499000,
    category: Category.Electronics,
    rating: 4.8,
    reviewCount: 891,
    image: '🎧',
    inStock: true,
    tags: ['headphone', 'sony', 'wireless', 'noise-cancelling', 'audio'],
    isFeatured: true,
  },
  {
    id: 'elec-003',
    name: 'Apple Watch Series 9',
    description:
      'Smartwatch canggih dengan layar Always-On Retina yang lebih terang. Fitur kesehatan lengkap termasuk ECG, SpO2, deteksi jatuh, dan crash detection. Tahan air hingga 50 meter.',
    price: 6299000,
    originalPrice: 6999000,
    category: Category.Electronics,
    rating: 4.7,
    reviewCount: 567,
    image: '⌚',
    inStock: true,
    tags: ['smartwatch', 'apple', 'fitness', 'health', 'wearable'],
    isFeatured: false,
  },
  {
    id: 'elec-004',
    name: 'Samsung Galaxy S24 Ultra',
    description:
      'Smartphone flagship Samsung dengan kamera 200MP dan S Pen terintegrasi. Layar Dynamic AMOLED 6.8 inci 120Hz, chipset Snapdragon 8 Gen 3, dan AI features terdepan.',
    price: 18999000,
    originalPrice: undefined,
    category: Category.Electronics,
    rating: 4.6,
    reviewCount: 423,
    image: '📱',
    inStock: true,
    tags: ['smartphone', 'samsung', 'android', 'camera', '5G'],
    isFeatured: true,
  },
  {
    id: 'elec-005',
    name: 'iPad Air M2',
    description:
      'Tablet serba bisa dengan chip M2 yang powerful. Layar Liquid Retina 11 inci, kompatibel dengan Apple Pencil dan Magic Keyboard. Sempurna untuk kreativitas, belajar, dan hiburan.',
    price: 11499000,
    originalPrice: 12999000,
    category: Category.Electronics,
    rating: 4.7,
    reviewCount: 289,
    image: '📱',
    inStock: false,
    tags: ['tablet', 'apple', 'ipad', 'creative', 'portable'],
    isFeatured: false,
  },

  // ── Clothing ─────────────────────────────────────────────────────────────
  {
    id: 'clth-001',
    name: 'Kaos Premium Cotton Pique',
    description:
      'T-shirt berkualitas tinggi dari 100% katun pique yang lembut dan breathable. Jahitan rapi dengan potongan modern yang cocok untuk berbagai kesempatan casual hingga semi-formal.',
    price: 299000,
    originalPrice: 399000,
    category: Category.Clothing,
    rating: 4.4,
    reviewCount: 1203,
    image: '👕',
    inStock: true,
    tags: ['kaos', 'cotton', 'casual', 'unisex', 'basic'],
    isFeatured: false,
  },
  {
    id: 'clth-002',
    name: 'Jaket Bomber Windbreaker',
    description:
      'Jaket bomber dengan material windbreaker yang ringan namun tahan angin dan cipratan air. Desain minimalis modern dengan saku dalam tersembunyi, tersedia dalam berbagai warna.',
    price: 799000,
    originalPrice: 999000,
    category: Category.Clothing,
    rating: 4.5,
    reviewCount: 456,
    image: '🧥',
    inStock: true,
    tags: ['jaket', 'bomber', 'windbreaker', 'outdoor', 'casual'],
    isFeatured: false,
  },
  {
    id: 'clth-003',
    name: 'Sneakers Urban Runner Pro',
    description:
      'Sneakers lari dengan teknologi cushioning EVA yang menyerap benturan secara optimal. Upper mesh breathable, outsole karet anti-selip, cocok untuk olahraga maupun penggunaan sehari-hari.',
    price: 1299000,
    originalPrice: 1699000,
    category: Category.Clothing,
    rating: 4.6,
    reviewCount: 782,
    image: '👟',
    inStock: true,
    tags: ['sneakers', 'running', 'olahraga', 'casual', 'sport'],
    isFeatured: true,
  },

  // ── Books ─────────────────────────────────────────────────────────────────
  {
    id: 'book-001',
    name: 'Clean Code — Robert C. Martin',
    description:
      'Buku wajib bagi setiap developer profesional. Robert Martin menjelaskan prinsip-prinsip menulis kode yang bersih, mudah dibaca, dan mudah di-maintain. Dilengkapi contoh praktis dalam Java.',
    price: 389000,
    originalPrice: 450000,
    category: Category.Books,
    rating: 4.8,
    reviewCount: 2341,
    image: '📚',
    inStock: true,
    tags: ['programming', 'clean-code', 'software-engineering', 'best-practice'],
    isFeatured: false,
  },
  {
    id: 'book-002',
    name: 'JavaScript: The Good Parts',
    description:
      'Douglas Crockford mengupas bagian terbaik dari JavaScript, bahasa pemrograman web paling populer. Buku tipis namun padat ini membantu Anda memahami konsep inti dan menghindari jebakan umum.',
    price: 259000,
    originalPrice: undefined,
    category: Category.Books,
    rating: 4.5,
    reviewCount: 1876,
    image: '📖',
    inStock: true,
    tags: ['javascript', 'programming', 'web-development', 'frontend'],
    isFeatured: false,
  },
  {
    id: 'book-003',
    name: 'Designing Data-Intensive Applications',
    description:
      'Martin Kleppmann membahas arsitektur sistem data modern secara komprehensif. Dari database hingga streaming, buku ini adalah referensi terbaik untuk membangun sistem yang scalable dan reliable.',
    price: 549000,
    originalPrice: 649000,
    category: Category.Books,
    rating: 4.9,
    reviewCount: 987,
    image: '📗',
    inStock: true,
    tags: ['database', 'system-design', 'backend', 'architecture'],
    isFeatured: false,
  },

  // ── Home ──────────────────────────────────────────────────────────────────
  {
    id: 'home-001',
    name: 'Lampu Meja LED Smart Architect',
    description:
      'Lampu meja dengan teknologi LED yang dapat diatur kecerahan dan suhu warna via app smartphone. Desain ergonomis dengan lengan fleksibel, port USB-C charging, dan mode baca anti-silau.',
    price: 599000,
    originalPrice: 749000,
    category: Category.Home,
    rating: 4.4,
    reviewCount: 634,
    image: '💡',
    inStock: true,
    tags: ['lampu', 'LED', 'smart', 'desk-lamp', 'workspace'],
    isFeatured: false,
  },
  {
    id: 'home-002',
    name: 'De\'Longhi Coffee Maker Magnifica',
    description:
      'Mesin kopi otomatis penuh yang mampu membuat espresso, cappuccino, dan latte sempurna. Grinder built-in, layar sentuh intuitif, dan sistem pembersih otomatis untuk pengalaman kopi terbaik di rumah.',
    price: 8999000,
    originalPrice: 10999000,
    category: Category.Home,
    rating: 4.7,
    reviewCount: 321,
    image: '☕',
    inStock: true,
    tags: ['kopi', 'coffee-maker', 'espresso', 'otomatis', 'dapur'],
    isFeatured: true,
  },
]

export const featuredProducts = products.filter((p) => p.isFeatured)

export const getProductById = (id: string): Product | undefined =>
  products.find((p) => p.id === id)

export const getProductsByCategory = (category: Category): Product[] =>
  products.filter((p) => p.category === category)

export const getRelatedProducts = (product: Product, limit = 3): Product[] =>
  products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, limit)

export const MAX_PRICE = Math.max(...products.map((p) => p.price))
export const MIN_PRICE = Math.min(...products.map((p) => p.price))
