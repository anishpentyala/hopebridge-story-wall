import React from 'react';
import { motion } from 'framer-motion';
import BackgroundElements from '@/components/BackgroundElements';
import StoryComposer from './StoryComposer';

export default function StorySubmitForm() {
  return (
    <div className="min-h-screen bg-blue-50 relative overflow-hidden">
      <BackgroundElements />
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-6 lg:px-8 z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 tracking-tight mt-4">
              Share Your{' '}
              <span className="text-blue-600">
                Story
              </span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Topic Selection, Prompt Deck & Form */}
      <section className="relative py-24 px-6 lg:px-8 max-w-5xl mx-auto">
        <StoryComposer />
      </section>
    </div>);
}
