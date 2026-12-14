import { BookOpen, ClipboardList, Gamepad2, Home, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export function Navbar() {
  return (
    <header className="topbar">
      <NavLink to="/" className="topbar-brand">
        <BookOpen size={20} className="topbar-brand-icon" aria-hidden="true" />
        <span>Novel Notebook</span>
      </NavLink>
      <nav className="topbar-nav" aria-label="Navigasi utama">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <Home size={17} aria-hidden="true" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <Settings size={17} aria-hidden="true" />
          <span>Pengaturan</span>
        </NavLink>
        <NavLink
          to="/snake"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <Gamepad2 size={17} aria-hidden="true" />
          <span>Snake Game</span>
        </NavLink>
        <NavLink
          to="/ut"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <ClipboardList size={17} aria-hidden="true" />
          <span>Usability Testing</span>
        </NavLink>
      </nav>
    </header>
  );
}
