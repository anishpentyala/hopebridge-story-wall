import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PageNotFound() {
  const location = useLocation();

  const suggestions = [
    { label: 'Home', page: 'Home' },
    { label: 'Find Resources', page: 'Resources' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full text-center"
      >
        <div className="text-8xl font-bold text-blue-100 mb-2">404</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Page not found</h1>
        <p className="text-gray-600 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
          If you need immediate help, call <a href="tel:988" className="text-blue-600 font-semibold">988</a>.
        </p>

        <div className="space-y-2 mb-8">
          {suggestions.map(s => (
            <Link key={s.page} to={createPageUrl(s.page)}>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-gray-200 hover:border-blue-200 hover:bg-blue-50 group">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-gray-700 text-sm">{s.label}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
              </div>
            </Link>
          ))}
        </div>

        <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 font-medium">
          <Link to={createPageUrl('Home')}>
            Back to Home
          </Link>
        </Button>
      </motion.div>
    </div>
  );
}
