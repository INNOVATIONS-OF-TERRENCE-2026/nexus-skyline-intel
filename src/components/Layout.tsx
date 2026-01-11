import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

interface LayoutProps {
  children: React.ReactNode;
  fullScreen?: boolean;
}

export const Layout = ({ children, fullScreen = false }: LayoutProps) => {
  const { pathname } = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className={fullScreen ? "flex-1 pt-16" : "flex-1 pt-16 pb-8"}>
        {children}
      </main>
      {!fullScreen && <Footer />}
    </div>
  );
};

export default Layout;
