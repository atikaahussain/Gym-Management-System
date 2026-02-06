import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { scroller } from "react-scroll";
import { AiOutlineMenu, AiOutlineClose } from "react-icons/ai";

const menuItems = [
  { id: "home", name: "Home" },
  { id: "about", name: "About Us" },
  { id: "plans", name: "Pricing Plans" },
  { id: "contact", name: "Contact Us" },
];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    const handleScroll = () => setIsSticky(window.scrollY > 0);
    const handleResize = () => window.innerWidth >= 768 && closeMenu();

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleNavClick = (targetId) => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        scroller.scrollTo(targetId, {
          duration: 500,
          smooth: true,
          offset: -70,
        });
      }, 100); // slight delay to wait for homepage mount
    } else {
      scroller.scrollTo(targetId, {
        duration: 500,
        smooth: true,
        offset: -70,
      });
    }
    closeMenu();
  };

  const NavLink = ({ item }) => (
    <span
      onClick={() => handleNavClick(item.id)}
      className="hover:text-[#ff3939] transition-all cursor-pointer p-2"
    >
      {item.name}
    </span>
  );

  const AuthButtons = ({ mobile }) => (
    <div className={`flex ${mobile ? "flex-col w-full gap-4" : "gap-4"}`}>
      <Link
        to="/login"
        className="text-white bg-[#ff3939] px-4 py-2 rounded-md hover:bg-[#e02c2c] transition-all cursor-pointer text-center"
      >
        Login
      </Link>
      <Link
        to="/signup"
        className="text-white bg-[#ff3939] px-4 py-2 rounded-md hover:bg-[#e02c2c] transition-all cursor-pointer text-center"
      >
        Sign Up
      </Link>
    </div>
  );

  return (
    <header className={`fixed w-full z-50 ${isSticky ? "bg-black bg-opacity-80" : ""}`}>
      <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <span
          onClick={() => handleNavClick("home")}
          className="text-2xl font-bold text-[#ff3939] cursor-pointer"
        >
          Levels Gym
        </span>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {menuItems.map((item) => (
            <NavLink key={item.id} item={item} />
          ))}
          <AuthButtons />
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={toggleMenu}
          className="md:hidden text-white p-2 hover:text-[#ff3939] transition-all"
        >
          {isMenuOpen ? <AiOutlineClose size={24} /> : <AiOutlineMenu size={24} />}
        </button>

        {/* Mobile Navigation */}
        <div
          className={`fixed top-16 left-0 right-0 bg-black bg-opacity-90 backdrop-blur-sm p-4 transition-all duration-300 md:hidden ${
            isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
        >
          <div className="flex flex-col items-center gap-6">
            {menuItems.map((item) => (
              <NavLink key={item.id} item={item} />
            ))}
            <AuthButtons mobile={true} />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
