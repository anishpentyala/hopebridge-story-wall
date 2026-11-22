import React from 'react';

// Minimal layout for the standalone Story Wall (the full HopeBridge site has its own nav and footer).
export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-white">
      <main>{children}</main>
      <footer className="bg-gray-900 text-gray-300 text-sm px-6 py-8 text-center">
        <p>HopeBridge Story Wall · built for the CSC Winter Sparkathon</p>
        <p className="mt-1 text-gray-400">
          The stories shown here are AI-written sample stories. See the README for details.
        </p>
      </footer>
    </div>
  );
}
