import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { HiHome, HiPencilAlt, HiMicrophone, HiSun, HiMoon, HiMenu, HiX, HiGlobe } from "react-icons/hi";

export function Navbar(): JSX.Element {
  const [isLightTheme, setIsLightTheme] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navItems: Array<{ to: string; label: string; icon: React.ReactNode }> = [
    { to: "/", label: "Home", icon: <HiHome className="w-5 h-5" /> },
    { to: "/text", label: "Text", icon: <HiPencilAlt className="w-5 h-5" /> },
    { to: "/voice", label: "Voice", icon: <HiMicrophone className="w-5 h-5" /> }
  ];

  useEffect(() => {
    const saved = window.localStorage.getItem("linguaai-theme");
    if (saved === "dark") {
      setIsLightTheme(false);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isLightTheme ? "light" : "dark");
    window.localStorage.setItem("linguaai-theme", isLightTheme ? "light" : "dark");
  }, [isLightTheme]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled ? "py-2" : "py-4"
      }`}
    >
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <motion.div
          className={`glass-card rounded-2xl px-4 py-3 md:px-6 ${
            scrolled ? "shadow-lg shadow-accent/10" : ""
          }`}
          whileHover={{ boxShadow: "0 0 40px -10px var(--glow-primary)" }}
        >
          <div className="flex items-center justify-between">
            {/* Logo */}
            <NavLink to="/" className="group flex items-center gap-3">
              <motion.div
                className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent2"
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
              >
                <HiGlobe className="w-6 h-6 text-white" />
                <motion.div
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-accent to-accent2"
                  animate={{ opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{ filter: "blur(8px)", zIndex: -1 }}
                />
              </motion.div>
              <div className="flex flex-col">
                <motion.span
                  className="gradient-text text-xl font-bold tracking-tight"
                  whileHover={{ scale: 1.02 }}
                >
                  LinguaAI
                </motion.span>
                <span className="text-[10px] uppercase tracking-wider text-muted">
                  Neural Translation
                </span>
              </div>
            </NavLink>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-2 rounded-xl bg-surface/50 p-1.5 backdrop-blur-sm sm:flex">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-r from-accent/20 to-accent2/20 text-text shadow-lg shadow-accent/20"
                        : "text-muted hover:bg-surface hover:text-text"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="text-base">{item.icon}</span>
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-accent/10 to-accent2/10"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <motion.button
                aria-label="Toggle theme"
                onClick={() => setIsLightTheme((prev) => !prev)}
                className="relative flex h-10 w-16 items-center rounded-full bg-surface p-1 shadow-inner"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent2 text-sm shadow-lg"
                  animate={{ x: isLightTheme ? 24 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  {isLightTheme ? <HiSun className="w-4 h-4 text-white" /> : <HiMoon className="w-4 h-4 text-white" />}
                </motion.div>
              </motion.button>

              {/* Mobile Menu Button */}
              <motion.button
                aria-label="Toggle menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-xl sm:hidden"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <motion.span
                  animate={{ rotate: mobileOpen ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {mobileOpen ? <HiX className="w-5 h-5" /> : <HiMenu className="w-5 h-5" />}
                </motion.span>
              </motion.button>
            </div>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden sm:hidden"
              >
                <nav className="mt-4 grid gap-2 border-t border-glass-border pt-4">
                  {navItems.map((item, index) => (
                    <motion.div
                      key={item.to}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <NavLink
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-all ${
                            isActive
                              ? "bg-gradient-to-r from-accent/20 to-accent2/20 text-text"
                              : "text-muted hover:bg-surface hover:text-text"
                          }`
                        }
                      >
                        <span className="text-xl">{item.icon}</span>
                        <span>{item.label}</span>
                      </NavLink>
                    </motion.div>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.header>
  );
}
