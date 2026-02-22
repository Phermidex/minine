import React from 'react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-6 border-t bg-background">
      <div className="container flex items-center justify-center">
        <p className="text-sm text-muted-foreground">
          © {currentYear} Mi Cine. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
