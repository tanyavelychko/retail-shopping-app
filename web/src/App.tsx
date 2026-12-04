import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ProductListScreen } from './screens/ProductListScreen';
import { ProductDetailScreen } from './screens/ProductDetailScreen';
import { CartScreen } from './screens/CartScreen';
import { CheckoutResultScreen } from './screens/CheckoutResultScreen';
import { CartHeaderButton } from './components/CartHeaderButton';
import { CartExpiredNotice } from './components/CartExpiredNotice';

const titleFor = (pathname: string): string => {
  if (pathname.startsWith('/products/')) return 'Product';
  if (pathname === '/cart') return 'Cart';
  if (pathname === '/order') return 'Order';
  return 'Products';
};

const Header = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isHome = pathname === '/';
  const isResult = pathname === '/order';
  // Back is hidden on the order result screen, as on mobile.
  const showBack = !isHome && !isResult;

  const goBack = () => {
    // idx === 0 means this is the first entry in history (deep link) - go home instead.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate('/');
  };

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4">
      <div className="flex items-center gap-3">
        {showBack && (
          <button type="button" onClick={goBack} aria-label="Back" className="-ml-2 flex h-10 w-8 items-center justify-center text-3xl leading-none text-primary">
            ‹
          </button>
        )}
        <h1 className="text-lg font-bold">{titleFor(pathname)}</h1>
      </div>
      {!isResult && <CartHeaderButton onClick={() => navigate('/cart')} />}
    </header>
  );
};

const App = () => (
  <CartProvider>
    <BrowserRouter>
      <div className="mx-auto min-h-screen max-w-2xl bg-[#f2f2f2]">
        <Header />
        <CartExpiredNotice />
        <main>
          <Routes>
            <Route path="/" element={<ProductListScreen />} />
            <Route path="/products/:productId" element={<ProductDetailScreen />} />
            <Route path="/cart" element={<CartScreen />} />
            <Route path="/order" element={<CheckoutResultScreen />} />
            <Route path="*" element={<ProductListScreen />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  </CartProvider>
);

export default App;
