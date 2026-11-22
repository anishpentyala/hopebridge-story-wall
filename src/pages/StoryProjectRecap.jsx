import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createPageUrl } from '../utils';

const DROPIN_PHOTOS = [
  '/images/community/dropin-01.jpg',
  '/images/community/dropin-02.jpg',
  '/images/community/dropin-03.jpg',
  '/images/community/dropin-04.jpg',
  '/images/community/dropin-06.jpg',
  '/images/community/dropin-07.jpg',
  '/images/community/dropin-08.jpg',
  '/images/community/dropin-09.jpg',
  '/images/community/dropin-11.jpg',
];

const BOOTH_PHOTOS = [
  '/images/community/story-project-season-1.jpg',
  '/images/community/booth-01.jpg',
  '/images/community/booth-02.jpg',
  '/images/community/booth-03.jpg',
  '/images/community/booth-04.jpg',
  '/images/community/booth-05.jpg',
];

export default function StoryProjectRecap() {
  return (
    <div className="min-h-screen bg-blue-50">
      {/* HERO */}
      <section data-navbar-theme="dark" className="pt-28 pb-20 px-6 lg:px-8 bg-blue-700">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <Link
              to={createPageUrl('StoryProject')}
              className="inline-flex items-center gap-2 text-blue-100 hover:text-white text-sm font-semibold mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Story Wall
            </Link>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white leading-tight">
              Story Project <span className="text-blue-200">Recap</span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* WHAT IS THE STORY PROJECT */}
      <section className="py-16 px-6 lg:px-8 bg-blue-50">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-4">
              What is the Story Project?
            </h2>
            <p className="text-gray-800 text-lg font-bold leading-relaxed">
              The Story Project is HopeBridge&apos;s growing, anonymous collection of real stories from Asian American teens, believed to be one of the first youth-led archives of its kind. Every story is submitted directly by a teen, in their own words, about cultural identity, academic pressure, or family disconnect, and it&apos;s free to read for anyone who needs to know they aren&apos;t alone. It matters because teens rarely get a space built entirely for them to be heard without judgment, and this is that space.
            </p>
          </motion.div>
        </div>
      </section>

      {/* STORY PROJECT SEASON 1 */}
      <section data-navbar-theme="dark" className="py-20 px-6 lg:px-8 bg-blue-900">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-16 text-center"
          >
            Story Project Season 1
          </motion.h2>

          {/* Club Drop-Ins */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h3 className="text-2xl sm:text-3xl font-black text-white mb-6">Club Drop-Ins</h3>
            <div className="max-w-3xl">
              <p className="text-white/80 text-lg leading-relaxed">
                We hosted over <span className="text-blue-300 font-bold">eight interactive drop-in sessions</span> at Key Clubs and student organizations across <span className="text-blue-300 font-bold">six Lake Washington area high schools</span>, including Eastlake, Skyline, Woodinville, Issaquah, and Redmond High School, reaching <span className="text-blue-300 font-bold">1,500 students</span> directly. Each session brought HopeBridge into club meetings where we led discussions on our three core pillars: <span className="text-blue-300 font-semibold">cultural identity</span>, <span className="text-blue-300 font-semibold">academic pressure</span>, and <span className="text-blue-300 font-semibold">family disconnect</span>. Many students also participated in the Story Project, submitting personal stories and reflections.
              </p>
            </div>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-20">
            {DROPIN_PHOTOS.map((src, index) => (
              <motion.div
                key={src}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
                className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-white/10 transition duration-300 hover:border-white/40 hover:scale-105"
              >
                <img src={src} alt={`Club Drop-In session ${index + 1}`} loading="lazy" className="w-full h-full object-cover" />
              </motion.div>
            ))}
          </div>

          {/* Community Story Wall Booths */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h3 className="text-2xl sm:text-3xl font-black text-white mb-6">Community Story Wall Booths</h3>
            <div className="max-w-3xl">
              <p className="text-white/80 text-lg leading-relaxed">
                In <span className="text-blue-300 font-bold">December 2025</span>, we set up <span className="text-blue-300 font-bold">two community story wall booths</span> at <span className="text-blue-300 font-semibold">Woodinville High School</span> and <span className="text-blue-300 font-semibold">Skyline High School&apos;s Holiday Bazaar</span>, reaching over <span className="text-blue-300 font-bold">200 students</span> across both events. Each booth invited students to pause, reflect, and put words to experiences they don&apos;t always get to talk about out loud, helping them to engage with our main three pillars.
              </p>
            </div>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {BOOTH_PHOTOS.map((src, index) => (
              <motion.div
                key={src}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
                className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-white/20 bg-white/10 transition duration-300 hover:border-white/40 hover:scale-105"
              >
                <img src={src} alt={`Community Story Wall Booth photo ${index + 1}`} loading="lazy" className="w-full h-full object-cover" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
