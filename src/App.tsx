import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Spinner } from './components/ui/controls'
import ShopLayout from './layouts/ShopLayout'
import Home from './pages/Home'
import ErrorPage from './pages/ErrorPage'
import NotFound from './pages/NotFound'

// Customer pages (code-split)
const Shop = lazy(() => import('./pages/Shop'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Collections = lazy(() => import('./pages/Collections'))
const About = lazy(() => import('./pages/About'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'))
const Account = lazy(() => import('./pages/Account'))
const TrackOrder = lazy(() => import('./pages/TrackOrder'))
const AccountOrder = lazy(() => import('./pages/TrackOrder').then((m) => ({ default: m.AccountOrder })))

// Admin (separate bundle, only loaded from /loginadmin or /admin)
const AdminLayout = lazy(() => import('./layouts/AdminLayout'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const AdminProducts = lazy(() => import('./pages/admin/Products'))
const ProductForm = lazy(() => import('./pages/admin/ProductForm'))
const Orders = lazy(() => import('./pages/admin/Orders'))
const NotificationsAdmin = lazy(() => import('./pages/admin/Notifications'))
const CategoriesAdmin = lazy(() => import('./pages/admin/Categories'))
const CollectionsAdmin = lazy(() => import('./pages/admin/CollectionsAdmin'))
const Customers = lazy(() => import('./pages/admin/People').then((m) => ({ default: m.Customers })))
const Shipping = lazy(() => import('./pages/admin/StoreAdmin').then((m) => ({ default: m.Shipping })))
const AdminTeam = lazy(() => import('./pages/admin/StoreAdmin').then((m) => ({ default: m.AdminTeam })))
const StoreSettingsPage = lazy(() => import('./pages/admin/StoreAdmin').then((m) => ({ default: m.StoreSettingsPage })))
const Subscribers = lazy(() => import('./pages/admin/People').then((m) => ({ default: m.Subscribers })))

const PageFallback = () => (
  <div className="grid min-h-screen place-items-center bg-ink text-bone">
    <Spinner />
  </div>
)

const s = (el: React.ReactNode) => <Suspense fallback={<PageFallback />}>{el}</Suspense>

const router = createBrowserRouter([
  {
    // Customer side — always the default experience
    path: '/',
    element: <ShopLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop', element: s(<Shop />) },
      { path: 'men', element: s(<Shop gender="men" />) },
      { path: 'women', element: s(<Shop gender="women" />) },
      { path: 'kids', element: s(<Shop gender="kids" />) },
      { path: 'collections', element: s(<Collections />) },
      { path: 'about', element: s(<About />) },
      { path: 'product/:slug', element: s(<ProductDetail />) },
      { path: 'wishlist', element: s(<Wishlist />) },
      { path: 'cart', element: s(<Cart />) },
      { path: 'checkout', element: s(<Checkout />) },
      { path: 'order/:number', element: s(<OrderSuccess />) },
      { path: 'account', element: s(<Account />) },
      { path: 'account/orders/:number', element: s(<AccountOrder />) },
      { path: 'track', element: s(<TrackOrder />) },
      { path: '*', element: <NotFound /> },
    ],
  },
  // Admin side — reached only by typing the URL
  { path: '/loginadmin', element: s(<AdminLogin />), errorElement: <ErrorPage /> },
  {
    path: '/admin',
    element: s(<AdminLayout />),
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: s(<Dashboard />) },
      { path: 'products', element: s(<AdminProducts />) },
      { path: 'products/new', element: s(<ProductForm />) },
      { path: 'products/:id', element: s(<ProductForm />) },
      { path: 'orders', element: s(<Orders />) },
      { path: 'customers', element: s(<Customers />) },
      { path: 'categories', element: s(<CategoriesAdmin />) },
      { path: 'notifications', element: s(<NotificationsAdmin />) },
      { path: 'collections', element: s(<CollectionsAdmin />) },
      { path: 'subscribers', element: s(<Subscribers />) },
      { path: 'shipping', element: s(<Shipping />) },
      { path: 'admins', element: s(<AdminTeam />) },
      { path: 'settings', element: s(<StoreSettingsPage />) },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
