import type { ReactNode } from 'react';
import Navigation from './Navigation';
import '../../styles/Layout.css';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="layout">
      <Navigation />
      <main className="main-content">{children}</main>
      <footer className="footer">
        <p>&copy; 2025 TechAssess. All rights reserved.</p>
      </footer>
    </div>
  );
}
