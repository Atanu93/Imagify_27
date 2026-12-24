import React, { useContext, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ResultFooter from "./components/ResultFooter";
import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";

import NotFound from "./pages/NotFound";

import { AppContext } from "./context/AppContext";

// Lazy-loaded pages
const Home = lazy(() => import("./pages/Home"));
const Result = lazy(() => import("./pages/Result"));
const BuyCredit = lazy(() => import("./pages/BuyCredit"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Characters = lazy(() => import("./pages/Characters"));
const Storyboard = lazy(() => import("./pages/Storyboard"));
const Features = lazy(() => import("./pages/Features"));
const About = lazy(() => import("./pages/About"));
const Careers = lazy(() => import("./pages/Careers"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const AddBlog = lazy(() => import("./pages/AddBlog"));

const App = () => {
  const { showLogin } = useContext(AppContext);
  const location = useLocation();

  const isResultPage = location.pathname === "/result";

  return (
    <div className="min-h-screen bg-linear-to-b from-teal-50 to-orange-50 px-4 sm:px-10 md:px-14 lg:px-28">
      <ToastContainer position="bottom-right" />

      <Navbar />

      {showLogin && <Login />}

      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/about" element={<About />} />
          <Route path="/careers" element={<Careers />} />

          {/* Public blog routes */}
          <Route path="/blog" element={<Blog />} />
          <Route
            path="/blog/add-new"
            element={
              <ProtectedRoute>
                <AddBlog />
              </ProtectedRoute>
            }
          />
          <Route path="/blog/:id" element={<BlogDetail />} />

          {/* Login required */}
          <Route
            path="/buy-credit"
            element={
              <ProtectedRoute>
                <BuyCredit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/result"
            element={
              <ProtectedRoute>
                <Result />
              </ProtectedRoute>
            }
          />
          <Route
            path="/gallery"
            element={
              <ProtectedRoute>
                <Gallery />
              </ProtectedRoute>
            }
          />
          <Route
            path="/characters"
            element={
              <ProtectedRoute>
                <Characters />
              </ProtectedRoute>
            }
          />
          <Route
            path="/storyboard"
            element={
              <ProtectedRoute>
                <Storyboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all route for 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      {isResultPage ? <ResultFooter /> : <Footer />}
    </div>
  );
};

export default App;
