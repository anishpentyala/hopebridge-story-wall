import React from 'react';

const topics = [
{ id: 'cultural_identity', label: 'Cultural Identity' },
{ id: 'academic_stress', label: 'Academic Stress' },
{ id: 'family_pressures', label: 'Family Pressures' }];

const filterButtonClasses = (isSelected) =>
  `w-full sm:w-auto rounded-xl border px-5 py-3 text-center font-bold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:px-6 ${
    isSelected
      ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-500/25'
      : 'border-blue-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:shadow-md'
  }`;


export default function StoryFilters({ selectedTopic, onTopicChange }) {
  return (
    <div className="grid grid-cols-2 gap-3 mb-12 sm:flex sm:flex-wrap sm:gap-4">

      <button
        type="button"
        aria-pressed={selectedTopic === null}
        onClick={() => onTopicChange(null)}
        className={filterButtonClasses(selectedTopic === null)}>
         All Stories
      </button>

      {topics.map((topic) => {
        return (
          <button
            key={topic.id}
            type="button"
            aria-pressed={selectedTopic === topic.id}
            onClick={() => onTopicChange(topic.id)}
            className={filterButtonClasses(selectedTopic === topic.id)}>
            {topic.label}
          </button>);

      })}
    </div>);

}
