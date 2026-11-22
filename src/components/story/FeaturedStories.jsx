import React from 'react';
import { motion } from 'framer-motion';
import StoryCard from './StoryCard';

export default function FeaturedStories({ stories, onLike, likedStories, isAdmin, onDelete }) {
  return (
    <div className="mb-20">
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="flex items-center gap-4 mb-10">
        <h2 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
          Featured Stories
        </h2>
      </motion.div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {stories.map((story) => (
          <StoryCard
            key={story.id}
            story={story}
            onLike={onLike}
            isLiked={likedStories.includes(story.id)}
            isAdmin={isAdmin}
            onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}