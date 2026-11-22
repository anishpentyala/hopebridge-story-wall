import React, { Fragment, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { moderateStoryText } from '@/lib/contentModeration';
import { submitStory } from '@/lib/localStories';
import CrisisSupportCard from './CrisisSupportCard';
import DeleteCodeCard from './DeleteCodeCard';
import './StoryComposer.css';

function HopeBridgeLogo({ small }) {
  return (
    <span className={`hbsp-logo${small ? ' hbsp-logo--small' : ''}`}>
      <img
        className="hbsp-logo__mark"
        src="/images/hopebridge-logo-primary.svg"
        alt="HopeBridge"
      />
    </span>
  );
}

const topics = [
{
  value: 'academic_stress',
  label: 'Academic Pressure',
  description: 'Grades, expectations, burnout, and finding balance.',
  prompts: [
    'When did academic pressure become more than motivation?',
    'How do grades affect the way you see yourself?',
    'What do you wish adults understood about school stress?',
    'Describe a time you chose your well-being over achievement.',
    'What helps you reset when expectations feel overwhelming?'
  ]
},
{
  value: 'cultural_identity',
  label: 'Cultural Identity',
  description: 'Belonging, traditions, representation, and identity.',
  prompts: [
    'When have you felt caught between two cultures?',
    'What tradition makes you feel most connected to your identity?',
    'Have you ever hidden part of your culture to fit in?',
    'What do you wish others understood about your background?',
    'How has your cultural identity become a source of strength?'
  ]
},
{
  value: 'family_pressures',
  label: 'Family Disconnect',
  description: 'Communication, generational differences, and feeling heard.',
  prompts: [
    'What do you wish your family understood about you?',
    'When do you feel least heard at home?',
    'How do generational differences affect your relationship?',
    'Describe a time communication with family felt difficult.',
    'What would feeling understood by your family look like?'
  ]
}];

export default function StoryComposer({ onSubmitted, footer = null, showBottomInfo = true }) {
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [isDealing, setIsDealing] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    topic: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [crisisMessage, setCrisisMessage] = useState('');

  const resetComposer = () => {
    setIsSuccess(false);
    setSubmitResult(null);
    setAgeConfirmed(false);
    setError('');
    setCrisisMessage('');
    setFormData({ title: '', content: '', topic: '' });
    setSelectedTopic(null);
    setSelectedPrompt('');
    setIsWriting(false);
  };

  const handleTopicClick = (topic) => {
    if (selectedTopic?.value === topic.value) {
      setSelectedTopic(null);
      return;
    }
    setSelectedTopic(topic);
    setFormData((prev) => ({ ...prev, topic: topic.value }));
    setIsDealing(false);
    requestAnimationFrame(() => setIsDealing(true));
  };

  const handlePromptSelect = (prompt) => {
    setSelectedPrompt(prompt);
    setFormData((prev) => ({ ...prev, title: prompt }));
    setIsWriting(true);
  };

  const handleWriteFreely = () => {
    setSelectedPrompt('');
    setFormData((prev) => ({ ...prev, title: `${selectedTopic.label} — My Story` }));
    setIsWriting(true);
  };

  const handleBackToPrompts = () => {
    setIsWriting(false);
    setSelectedPrompt('');
    setFormData((prev) => ({ ...prev, title: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCrisisMessage('');

    if (!formData.title.trim() || !formData.content.trim() || !formData.topic) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.content.length < 50) {
      setError('Story must be at least 50 characters');
      return;
    }

    if (!ageConfirmed) {
      setError("Please confirm you're 13 or older, or that you have a parent or guardian's permission.");
      return;
    }

    const moderation = moderateStoryText({
      title: formData.title,
      content: formData.content
    });

    if (!moderation.isClean) {
      setError(moderation.reason);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitStory({
        title: formData.title.trim(),
        author_name: 'Anonymous',
        content: formData.content.trim(),
        topic: formData.topic
      });

      setSubmitResult(result);
      setIsSuccess(true);
      try {
        await onSubmitted?.();
      } catch (refreshError) {
        console.error('Failed to refresh stories:', refreshError);
      }
    } catch (err) {
      // Network errors keep the text in the form so nothing the person wrote is lost.
      // The server's supportive crisis message is shown as-is, never swapped for a generic error.
      if (err?.crisisSupport) {
        setCrisisMessage(err.message);
      } else {
        setError(err?.message || 'Failed to submit story. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    const isPendingReview = submitResult?.status === 'pending_review';
    return (
      <div className="text-center max-w-md mx-auto py-8 space-y-5">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${isPendingReview ? 'bg-blue-100' : 'bg-green-100'}`}>
          {isPendingReview ? (
            <AlertCircle className="w-10 h-10 text-blue-600" />
          ) : (
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          )}
        </div>
        {isPendingReview ? (
          <div>
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">Submitted for review</h2>
            <p className="text-gray-600">
              Stories with content our automated check flags are held for a moderator to review before they appear on the Story Wall.
            </p>
          </div>
        ) : (
          <div>
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">Thank you for sharing!</h2>
            <p className="text-gray-600">
              Your story passed our automated check and is now on the Story Wall.
            </p>
          </div>
        )}
        {submitResult?.crisisSupport && (
          <CrisisSupportCard message={submitResult.message} />
        )}
        {!submitResult?.crisisSupport && submitResult?.message && (
          <p className="text-sm text-gray-600">{submitResult.message}</p>
        )}
        <DeleteCodeCard storyId={submitResult?.id} deleteToken={submitResult?.deleteToken} />
        <Button
          onClick={resetComposer}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full">
          Submit Another Story
        </Button>
      </div>);
  }

  if (isWriting && selectedTopic) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}>
        <div className="hbsp-write-card">
          <span className="hbsp-card-blob hbsp-card-blob--tl" aria-hidden="true" />
          <span className="hbsp-card-blob hbsp-card-blob--br" aria-hidden="true" />

          {error &&
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </motion.div>
          }

          {crisisMessage && (
            <div className="mb-6">
              <CrisisSupportCard message={crisisMessage} />
            </div>
          )}

          <HopeBridgeLogo />
          <h2>Topic: {selectedTopic.label}</h2>
          {selectedPrompt ? (
            <p className="hbsp-selected-prompt">{selectedPrompt}</p>
          ) : (
            <p className="hbsp-selected-prompt">Writing freely — no prompt, just share what's on your mind.</p>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="hbsp-response" className="sr-only">Your anonymous response</label>
            <textarea
              id="hbsp-response"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Write your story here..."
              maxLength={3000}
              required
              className="hbsp-response" />

            <div className="hbsp-form-meta">
              <span>Your name will not be shown.</span>
              <span>{formData.content.length} / 3000</span>
            </div>

            <p className="-mt-2 mb-3 text-xs text-[#56688d]">
              Stories are checked automatically and published right away. Please don't include contact info or links.
            </p>

            <div className="mb-4 flex items-start gap-2">
              <input
                id="hbsp-age"
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => { setAgeConfirmed(e.target.checked); setError(''); }}
                required
                className="mt-0.5 h-4 w-4 flex-shrink-0 accent-blue-600" />
              <label htmlFor="hbsp-age" className="text-sm">
                I&apos;m 13 or older, or I have a parent/guardian&apos;s permission.
              </label>
            </div>

            <div className="hbsp-actions">
              <button type="button" className="hbsp-secondary" onClick={handleBackToPrompts}>
                Back to Prompts
              </button>
              <button
                type="submit"
                className="hbsp-primary"
                disabled={isSubmitting || !formData.content.trim()}>
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Sharing...
                  </span>
                ) : 'Share Anonymously'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>);
  }

  return (
    <>
      <div className="hbsp-cards">
        <div className="hbsp-cards__heading">
          <h2>Choose a Topic</h2>
          <p>Start with the experience you want to talk about.</p>
        </div>
        <div className="hbsp-topic-grid">
          {topics.map((topic, topicIndex) => (
            <Fragment key={topic.value}>
              <button
                type="button"
                onClick={() => handleTopicClick(topic)}
                className={`hbsp-topic-card${selectedTopic?.value === topic.value ? ' is-active' : ''}`}
                aria-pressed={selectedTopic?.value === topic.value}
                aria-label={`Choose ${topic.label} topic`}>
                <span className="hbsp-card-blob hbsp-card-blob--tl" aria-hidden="true" />
                <span className="hbsp-card-blob hbsp-card-blob--br" aria-hidden="true" />
                <strong>Topic: {topic.label}</strong>
                <span>{topic.description}</span>
              </button>

              {selectedTopic?.value === topic.value &&
              <div
                className={`hbsp-prompt-panel${isDealing ? ' is-dealing' : ''}`}
                style={{ gridColumn: topicIndex + 1 }}>
                <div className="hbsp-prompt-deck">
                  {selectedTopic.prompts.map((prompt, index) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handlePromptSelect(prompt)}
                      className="hbsp-prompt-card"
                      style={{ zIndex: index + 1 }}
                      aria-label={prompt}>
                      <strong className="hbsp-prompt-card__title">Topic: {selectedTopic.label}</strong>
                      <span className="hbsp-prompt-card__text">Prompt: {prompt}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleWriteFreely}
                  className="hbsp-write-freely"
                >
                  Or write freely without a prompt →
                </button>
              </div>
              }
            </Fragment>
          ))}
        </div>

        {footer && !selectedTopic &&
        <div className="hbsp-cards__switch">
          {footer}
        </div>
        }
      </div>

      {showBottomInfo &&
      <section className="relative py-20 px-6 lg:px-8 text-center">
        <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <p className="text-2xl text-gray-900 font-semibold mb-2">Your story matters</p>
          <p className="text-gray-600 text-lg">Thank you for contributing to our community</p>
        </motion.div>
      </section>
      }
    </>);
}
