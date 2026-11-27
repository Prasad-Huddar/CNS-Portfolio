import homepageImg from '../assets/images/gallery/01-homepage.png';
import loginImg from '../assets/images/gallery/02-login.jpeg';
import catalogueImg from '../assets/images/gallery/03-catalogue.jpeg';
import customerOrdersImg from '../assets/images/gallery/04-customer-orders.jpeg';
import adminDashImg from '../assets/images/gallery/05-admin-dashboard.jpeg';
import adminProductsImg from '../assets/images/gallery/06-admin-products.jpeg';
import adminOrdersImg from '../assets/images/gallery/07-admin-orders.jpeg';
import adminUsersImg from '../assets/images/gallery/08-admin-users-rbac.jpeg';
import securityLogsImg from '../assets/images/gallery/09-security-logs-hmac.jpeg';
import cryptoLabImg from '../assets/images/gallery/10-admin-crypto-lab.jpeg';

export const GALLERY_CATEGORIES = [
  'All',
  'Homepage',
  'Login & Registration',
  'Product Catalogue',
  'Transaction Security',
  'Admin Dashboard',
  'Admin Crypto Lab',
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-homepage',
    category: 'Homepage',
    title: 'SecureShop Storefront Homepage',
    route: '/',
    image: homepageImg,
    description:
      'Live Flask storefront showing the AES-256-GCM · RSA-3072 · TLS 1.3 security badge, featured products, and authenticated session header.',
    uploadHint: 'src/assets/images/gallery/01-homepage.png',
  },
  {
    id: 'gal-login',
    category: 'Login & Registration',
    title: 'PBKDF2-SHA256 Secure Login Portal',
    route: '/login',
    image: loginImg,
    description:
      'Customer authentication screen displaying the PBKDF2-SHA256 badge, password visibility toggle, and encrypted SecureShop account sign-in.',
    uploadHint: 'src/assets/images/gallery/02-login.jpeg',
  },
  {
    id: 'gal-catalogue',
    category: 'Product Catalogue',
    title: 'Product Catalogue & Department Filters',
    route: '/products',
    image: catalogueImg,
    description:
      'Searchable product catalogue with department filters (Accessories, Books, Clothing, Electronics, Footwear, Home & Kitchen, Sports) and live stock counts.',
    uploadHint: 'src/assets/images/gallery/03-catalogue.jpeg',
  },
  {
    id: 'gal-customer-orders',
    category: 'Transaction Security',
    title: 'Customer Dashboard & Verified Order History',
    route: '/orders',
    image: customerOrdersImg,
    description:
      'Authenticated customer view showing RSA-3072 signing key registration, PBKDF2-HMAC-SHA256 status, AES-256-GCM + RSA-OAEP verification badges, and order receipts.',
    uploadHint: 'src/assets/images/gallery/04-customer-orders.jpeg',
  },
  {
    id: 'gal-admin-dash',
    category: 'Admin Dashboard',
    title: 'Enterprise Security & Store Administration Dashboard',
    route: '/admin/',
    image: adminDashImg,
    description:
      'Admin control panel showing registered users, catalogue count, verified checkouts, live security telemetry, recent orders, and HMAC-valid security events.',
    uploadHint: 'src/assets/images/gallery/05-admin-dashboard.jpeg',
  },
  {
    id: 'gal-admin-products',
    category: 'Admin Dashboard',
    title: 'Catalogue Administration — Manage Products',
    route: '/admin/products',
    image: adminProductsImg,
    description:
      'Admin product management console controlling authoritative database prices, inventory stock counts, and product visibility.',
    uploadHint: 'src/assets/images/gallery/06-admin-products.jpeg',
  },
  {
    id: 'gal-admin-orders',
    category: 'Admin Dashboard',
    title: 'Order Fulfilment & Crypto Status Console',
    route: '/admin/orders',
    image: adminOrdersImg,
    description:
      'Administrative order fulfilment view displaying cryptographic verification status alongside order confirmation and delivery updates.',
    uploadHint: 'src/assets/images/gallery/07-admin-orders.jpeg',
  },
  {
    id: 'gal-admin-users',
    category: 'Admin Dashboard',
    title: 'RBAC User Management & RSA-3072 Keys',
    route: '/admin/users',
    image: adminUsersImg,
    description:
      'Role-Based Access Control administration view showing Customer/Admin role assignments and registered RSA-3072 public key status.',
    uploadHint: 'src/assets/images/gallery/08-admin-users-rbac.jpeg',
  },
  {
    id: 'gal-security-logs',
    category: 'Transaction Security',
    title: 'HMAC-SHA256 Authenticated Security Logs',
    route: '/admin/security-logs',
    image: securityLogsImg,
    description:
      'Tamper-evident SecurityLog table recording login, logout, order placement, and transaction creation events with verified HMAC-SHA256 tags.',
    uploadHint: 'src/assets/images/gallery/09-security-logs-hmac.jpeg',
  },
  {
    id: 'gal-crypto-lab',
    category: 'Admin Crypto Lab',
    title: 'Hybrid Cryptography & Security Demonstration Lab',
    route: '/admin/crypto-demo',
    image: cryptoLabImg,
    description:
      'Interactive admin lab executing live AES-256-GCM, RSA-OAEP-3072, RSA-PSS, PBKDF2, HMAC-SHA256, tampering, nonce replay, and expired timestamp tests.',
    uploadHint: 'src/assets/images/gallery/10-admin-crypto-lab.jpeg',
  },
];
