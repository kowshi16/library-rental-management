
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import api from "./api";
import "./App.css";

type Book = {
  _id: string;
  title: string;
  author: string;
  description: string;
  category: string;
  formats: { format: string; availableCopies: number }[];
  coverImageId?: string;
};

type CartItem = {
  _id: string;
  book: Book;
  format: string;
  quantity: number;
};

const unwrap = (response: any) => response?.data?.data ?? response?.data ?? {};

const getBooksFromResponse = (response: any): Book[] => {
  const result = unwrap(response);
  if (Array.isArray(result)) return result;
  if (Array.isArray(result.books)) return result.books;
  if (Array.isArray(result.items)) return result.items;
  return [];
};

function Header() {
  const [user, setUser] = useState(
    localStorage.getItem("userName") || ""
  );

  useEffect(() => {
    const updateUser = () => setUser(localStorage.getItem("userName") || "");
    window.addEventListener("storage", updateUser);
    window.addEventListener("authChanged", updateUser);
    return () => {
      window.removeEventListener("storage", updateUser);
      window.removeEventListener("authChanged", updateUser);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("userId");
    window.dispatchEvent(new Event("authChanged"));
    window.location.href = "/";
  };

  return (
    <header className="header">
      <Link to="/" className="brand">BookNest</Link>
      <nav>
        <Link to="/">Catalogue</Link>
        {user && <Link to="/cart">My Cart</Link>}
        {user && <Link to="/orders">My Rentals</Link>}
        {user ? (
          <>
            <span className="welcome">Hi, {user}</span>
            <button className="nav-button" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="nav-register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}

function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState("");
  const [available, setAvailable] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const loadBooks = async () => {
        try {
          setLoading(true);
          setError("");

          const response = await api.get("/books", {
            params: {
              page,
              limit: 8,
              ...(search && { search }),
              ...(category && { category }),
              ...(format && { format }),
              ...(available && { available: "true" }),
            },
          });

          const result = unwrap(response);
          setBooks(getBooksFromResponse(response));
          console.log("API response:", response.data);
          console.log("Unwrapped result:", result);
          console.log("Total pages:", result.totalPages);

          setTotalPages(
            Number(result.totalPages || result.pagination?.totalPages || 1)
          );
        } catch {
          setError("Unable to load books. Please check that the backend is running.");
        } finally {
          setLoading(false);
        }
      };

      loadBooks();
    }, 250);

    return () => clearTimeout(timer);
  }, [search, category, format, available, page]);

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setFormat("");
    setAvailable(false);
    setPage(1);
  };

  return (
    <>
      <section className="hero-banner">
        <div>
          <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h1>Discover your next<br />favourite book.</h1>
          <p>Explore our collection and rent the books you love.</p>
          <a href="#catalogue" className="primary-button">Explore Books</a>
        </div>
        <div className="hero-decoration">BOOK<br />YOUR<br />NEXT<br />STORY</div>
      </section>

      <main className="container" id="catalogue">
        <div className="section-heading">
          <div>
            <p className="eyebrow">OUR COLLECTION</p>
            <h2>Explore the catalogue</h2>
          </div>
          <span>{books.length} books displayed</span>
        </div>

        <div className="filters">
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by title, author or description..."
          />

          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            <option value="">All categories</option>
            <option>Fiction</option>
            <option>Non-Fiction</option>
            <option>Academic</option>
            <option>Comics</option>
          </select>

          <select value={format} onChange={(e) => { setFormat(e.target.value); setPage(1); }}>
            <option value="">All formats</option>
            <option>Hardcover</option>
            <option>Paperback</option>
            <option>E-Book</option>
          </select>

          <label className="availability-filter">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => { setAvailable(e.target.checked); setPage(1); }}
            />
            Available only
          </label>

          <button className="secondary-button" onClick={resetFilters}>Clear</button>
        </div>

        {loading && <p className="status-message">Loading books...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && books.length === 0 && (
          <p className="status-message">No books found. Try changing your filters.</p>
        )}

        <div className="book-grid">
          {books.map((book) => {
            const totalCopies = book.formats?.reduce(
              (sum, item) => sum + item.availableCopies, 0
            ) ?? 0;

            return (
              <article className="book-card" key={book._id}>
                <Link to={`/books/${book._id}`} className="book-cover">
                  {book.coverImageId ? (
                    <img
                      src={`http://localhost:5000/api/images/${book.coverImageId}`}
                      alt={book.title}
                    />
                  ) : (
                    <div className="cover-placeholder">
                      <span>BOOKNEST</span>
                      <strong>{book.title}</strong>
                      <small>{book.author}</small>
                    </div>
                  )}
                </Link>
                <div className="book-info">
                  <span className="category-tag">{book.category}</span>
                  <h3><Link to={`/books/${book._id}`}>{book.title}</Link></h3>
                  <p className="book-author">by {book.author}</p>
                  <p className={totalCopies > 0 ? "stock available" : "stock unavailable"}>
                    {totalCopies > 0 ? `${totalCopies} copies available` : "Currently unavailable"}
                  </p>
                  <Link className="text-link" to={`/books/${book._id}`}>View details →</Link>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </main>
    </>
  );
}

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [format, setFormat] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBook = async () => {
      try {
        const response = await api.get(`/books/${id}`);
        const result = unwrap(response);
        const foundBook = result.book || result;
        setBook(foundBook);
        const firstAvailable = foundBook.formats?.find(
          (item: any) => item.availableCopies > 0
        );
        if (firstAvailable) setFormat(firstAvailable.format);
      } catch {
        setError("Unable to load this book.");
      }
    };
    loadBook();
  }, [id]);

  const selectedFormat = book?.formats.find((item) => item.format === format);

  const addToCart = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    try {
      await api.post("/cart/add", {
        bookId: book?._id,
        format,
        quantity,
      });
      setMessage("Book added to your cart successfully.");
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not add this book to your cart.");
      setMessage("");
    }
  };

  if (error && !book) return <main className="container"><p className="error-message">{error}</p></main>;
  if (!book) return <main className="container"><p className="status-message">Loading book...</p></main>;

  return (
    <main className="container detail-layout">
      <div className="detail-cover">
        {book.coverImageId ? (
          <img src={`http://localhost:5000/api/images/${book.coverImageId}`} alt={book.title} />
        ) : (
          <div className="cover-placeholder large">
            <span>BOOKNEST</span><strong>{book.title}</strong><small>{book.author}</small>
          </div>
        )}
      </div>

      <div className="detail-content">
        <span className="category-tag">{book.category}</span>
        <h1>{book.title}</h1>
        <p className="book-author">Written by {book.author}</p>
        <p className="description">{book.description}</p>

        <label>Choose a format</label>
        <select value={format} onChange={(e) => setFormat(e.target.value)}>
          {book.formats.map((item) => (
            <option key={item.format} value={item.format} disabled={item.availableCopies < 1}>
              {item.format} ({item.availableCopies} available)
            </option>
          ))}
        </select>

        <label>Quantity</label>
        <input
          type="number"
          min="1"
          max={selectedFormat?.availableCopies || 1}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
        />

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        <button
          className="primary-button"
          onClick={addToCart}
          disabled={!selectedFormat || selectedFormat.availableCopies < 1 || quantity > (selectedFormat?.availableCopies || 0)}
        >
          Add to Cart
        </button>
        <p className="small-note">Rental period: 14 days. Rental fees are shown during checkout.</p>
      </div>
    </main>
  );
}

function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        await api.post("/auth/register", { name, email, password });
      }

      const response = await api.post("/auth/login", { email, password });
      const result = unwrap(response);
      const user = result.user || result;

      localStorage.setItem("token", result.token);
      localStorage.setItem("userName", user.name || email);
      localStorage.setItem("userId", user.id || user._id || "");
      window.dispatchEvent(new Event("authChanged"));
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-wrapper">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">WELCOME TO BOOKNEST</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-subtitle">
          {mode === "login" ? "Sign in to manage your rentals." : "Join us and discover your next favourite book."}
        </p>

        {mode === "register" && (
          <label>
            Full name
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </label>
        )}

        <label>
          Email address
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>

        <label>
          Password
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
        </label>

        {error && <p className="error-message">{error}</p>}
        <button className="primary-button full-width" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
        </button>

        <p className="auth-switch">
          {mode === "login" ? "Don't have an account? " : "Already registered? "}
          <Link to={mode === "login" ? "/register" : "/login"}>
            {mode === "login" ? "Register" : "Login"}
          </Link>
        </p>
      </form>
    </main>
  );
}

function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCart = async () => {
    try {
      const response = await api.get("/cart");
      const result = unwrap(response);
      const cart = result.cart || result;
      setItems(cart.items || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load your cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCart(); }, []);

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      await api.put(`/cart/update/${itemId}`, { quantity });
      await loadCart();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not update quantity.");
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      await api.delete(`/cart/remove/${itemId}`);
      await loadCart();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not remove this item.");
    }
  };

  const checkout = async () => {
    try {
      setError("");
      const response = await api.post("/orders/checkout");
      const result = unwrap(response);
      setMessage(`Your rental order was created successfully. Order ID: ${result.order?._id || result._id || "Confirmed"}`);
      await loadCart();
    } catch (err: any) {
      setError(err.response?.data?.message || "Checkout failed. Please try again.");
    }
  };

  if (loading) return <main className="container"><p className="status-message">Loading your cart...</p></main>;

  return (
    <main className="container page-content">
      <p className="eyebrow">YOUR SELECTION</p>
      <h1>Shopping Cart</h1>
      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {items.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Find a book and add it to your cart to get started.</p>
          <Link to="/" className="primary-button">Browse Books</Link>
        </div>
      ) : (
        <div className="cart-list">
          {items.map((item) => (
            <div className="cart-item" key={item._id}>
              <div className="cart-book">
                <strong>{item.book?.title || "Book"}</strong>
                <span>{item.format}</span>
              </div>
              <div className="quantity-control">
                <button onClick={() => updateQuantity(item._id, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
              </div>
              <button className="remove-button" onClick={() => removeItem(item._id)}>Remove</button>
            </div>
          ))}
          <div className="checkout-panel">
            <p>Rental duration: <strong>14 days</strong></p>
            <p className="small-note">Rental fees are calculated by the backend at checkout.</p>
            <button className="primary-button" onClick={checkout}>Confirm Rental</button>
          </div>
        </div>
      )}
    </main>
  );
}

function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await api.get("/orders/my-orders");
        const result = unwrap(response);
        setOrders(Array.isArray(result) ? result : result.orders || []);
      } catch (err: any) {
        setError(err.response?.data?.message || "Unable to load rental history.");
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  return (
    <main className="container page-content">
      <p className="eyebrow">YOUR ACCOUNT</p>
      <h1>My Rentals</h1>
      {loading && <p className="status-message">Loading rental history...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-state">
          <h2>No rentals yet</h2>
          <p>Your completed rentals will appear here.</p>
          <Link to="/" className="primary-button">Explore Books</Link>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => (
          <article className="order-card" key={order._id}>
            <div className="order-heading">
              <strong>Order #{order._id}</strong>
              <span>{new Date(order.rentalDate).toLocaleDateString()}</span>
            </div>
            <p>Due date: <strong>{new Date(order.dueDate).toLocaleDateString()}</strong></p>
            <div className="order-books">
              {order.items?.map((item: any, index: number) => (
                <p key={index}>
                  {item.book?.title || "Book"} — {item.format} × {item.quantity}
                </p>
              ))}
            </div>
            <strong>Total: LKR {order.totalFee}</strong>
          </article>
        ))}
      </div>
    </main>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <strong>BookNest</strong>
      <p>Discover stories. Enjoy reading. Return for more.</p>
      <small>Library & Book Rental Management System</small>
    </footer>
  );
}

function AppContent() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="*" element={<main className="container page-content"><h1>Page not found</h1><Link to="/">Return home</Link></main>} />
      </Routes>
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
