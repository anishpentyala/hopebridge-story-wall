import React, { useEffect, useRef, useState } from 'react';

import './ThreeGoals.css';

const GOALS = [
  {
    title: 'Embracing Cultural Identity',
    stat: '1 in 3 Asian teens struggle',
    qualifier: 'with cultural identity',
    description: 'Placeholder copy about finding confidence, belonging, and connection while navigating the cultures that shape who we are.',
    number: '01',
  },
  {
    title: 'Navigating Academic Pressures',
    stat: 'Only 8% currently get help',
    description: 'Placeholder copy about making room for honest conversations, practical support, and a healthier definition of success.',
    number: '02',
  },
  {
    title: 'Breaking the Stigma Through Advocacy',
    stat: '50% less likely to seek help',
    description: 'Placeholder copy about replacing silence with understanding and making it safer to reach out when support is needed.',
    number: '03',
  },
];

export default function ThreeGoals() {
  const [expanded, setExpanded] = useState(null);
  const [touchRevealed, setTouchRevealed] = useState(false);
  const openerRef = useRef(null);
  const closeRef = useRef(null);

  const close = () => {
    setExpanded(null);
    setTouchRevealed(false);
    window.setTimeout(() => openerRef.current?.focus(), 0);
  };

  const open = (index, element) => {
    openerRef.current = element;
    setExpanded(index);
  };

  const selectCard = (event, index) => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover && !touchRevealed) {
      event.preventDefault();
      setTouchRevealed(true);
      return;
    }
    open(index, event.currentTarget);
  };

  useEffect(() => {
    if (expanded === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('keydown', handleKeyDown);
    closeRef.current?.focus();
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [expanded]);

  return (
    <section className="three-goals" aria-labelledby="three-goals-title">
      <h2 id="three-goals-title" className="three-goals__heading">Three goals</h2>

      <div
        className={`goal-deck${touchRevealed ? ' is-revealed' : ''}${expanded !== null ? ' has-expanded-card' : ''}`}
        onMouseLeave={() => expanded === null && setTouchRevealed(false)}
      >
        <p className="goal-deck__hint" aria-hidden="true">Hover or tap to explore</p>
        <div className="goal-deck__cards">
          {GOALS.map((goal, index) => (
            <button
              className={`goal-card goal-card--${index + 1}${expanded === index ? ' is-expanded' : ''}`}
              key={goal.title}
              onClick={(event) => selectCard(event, index)}
              aria-haspopup="dialog"
              aria-label={`Read more about ${goal.title}`}
            >
              <img className="goal-card__logo" src="/images/hopebridge-logo-primary.svg" alt="" />
              <span className="goal-card__content">
                <span className="goal-card__title"><span>Topic:</span> {goal.title}</span>
                <span className="goal-card__stat">{goal.stat}</span>
                {goal.qualifier && <span className="goal-card__qualifier">{goal.qualifier}</span>}
                <span className="goal-card__prompt">Read the goal <span aria-hidden="true">↗</span></span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        className={`goal-dialog${expanded !== null ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={expanded === null}
        aria-labelledby={expanded !== null ? `goal-dialog-title-${expanded}` : undefined}
        onMouseDown={(event) => event.target === event.currentTarget && close()}
      >
        {GOALS.map((goal, index) => (
          <article
            className={`goal-dialog__panel goal-dialog__panel--${index + 1}${expanded === index ? ' is-active' : ''}`}
            key={goal.title}
            aria-hidden={expanded !== index}
          >
            <button ref={expanded === index ? closeRef : null} className="goal-dialog__close" onClick={close} aria-label="Close goal details" tabIndex={expanded === index ? 0 : -1}>×</button>
            <img
              className="goal-dialog__logo"
              src="/images/hopebridge-logo-primary.svg"
              alt="HopeBridge — building bridges to brighter futures"
            />
            <h3 id={`goal-dialog-title-${index}`}><span>Topic:</span> {goal.title}</h3>
            <div className="goal-dialog__writing">
              <p className="goal-dialog__stat">{goal.stat}{goal.qualifier ? ` ${goal.qualifier}` : ''}</p>
              <p className="goal-dialog__description">{goal.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
