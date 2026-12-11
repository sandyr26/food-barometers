import React from 'react';
import { FaCircleArrowRight } from 'react-icons/fa6';
import BackButton from './BackButton';
import { ICON_SIZE, surveyStyles } from '../surveyStyles';
import { conversationStateLabel, mascotByState } from '../voiceMascot';
import type { ConversationState } from '../voiceMascot';
import type { Mascot } from '../surveyConfig';

interface SurveyPageLayoutProps {
  title: string;
  progressLabel: string;
  isVoice: boolean;
  onBack: () => void;
  children: React.ReactNode;
}

export const SurveyPageLayout: React.FC<SurveyPageLayoutProps> = ({ title, progressLabel, isVoice, onBack, children }) => (
  <div style={surveyStyles.page}>
    <header style={surveyStyles.header}><BackButton onClick={onBack} /><h1 style={surveyStyles.title}>{title}</h1><div style={surveyStyles.headerSpacer} /></header>
    <main style={surveyStyles.content}>
      <div style={surveyStyles.progressRow}><span>{progressLabel}</span>{isVoice && <span style={surveyStyles.liveBadge}>Questionnaire vocal</span>}</div>
      {children}
    </main>
  </div>
);

interface MascotPanelProps {
  mascot: Mascot;
  state: ConversationState;
}

export const MascotPanel: React.FC<MascotPanelProps> = ({ mascot, state }) => (
  <section style={surveyStyles.mascotPanel} aria-live="polite">
    <div style={{ ...surveyStyles.mascotGlow, ...(state === 'listening' ? surveyStyles.listeningGlow : {}) }}>
      <img src={mascotByState[mascot][state]} alt="Mascotte FOOD BAROMETER" style={{ ...surveyStyles.mascot, ...(state === 'thinking' ? surveyStyles.thinkingMascot : {}) }} />
    </div>
    <div style={surveyStyles.stateLabel}>{conversationStateLabel[state]}</div>
  </section>
);

interface QuestionCardProps {
  kicker: string;
  intros?: React.ReactNode[];
  question: string;
  image?: { src: string; alt: string };
  repeatLabel?: string;
  repeatDisabled?: boolean;
  onRepeat?: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ kicker, intros = [], question, image, repeatLabel, repeatDisabled = false, onRepeat }) => (
  <section style={{ ...surveyStyles.questionCard, ...(image ? surveyStyles.questionCardWithImage : {}) }}>
    <div style={surveyStyles.questionContent}>
      <span style={surveyStyles.questionKicker}>{kicker}</span>
      {intros.map((intro, index) => <p key={index} style={surveyStyles.intro}>{intro}</p>)}
      {question && <h2 style={surveyStyles.question}>{question}</h2>}
      {onRepeat && <button type="button" onClick={onRepeat} disabled={repeatDisabled} style={{ ...surveyStyles.repeatButton, ...(repeatDisabled ? surveyStyles.disabledButton : {}) }}>{repeatLabel}</button>}
    </div>
    {image && <img src={image.src} alt={image.alt} style={surveyStyles.questionImage} />}
  </section>
);

interface PresetChoicesProps {
  name: string;
  options: string[];
  values: string[];
  multiple?: boolean;
  exclusiveOption?: string;
  lockedOption?: string;
  // Pictures per option and the option being read aloud: the group is then shown as a scale of clickable pictures.
  images?: Record<string, string>;
  wideImages?: boolean;
  maxSelections?: number;
  highlighted?: string;
  disabled?: boolean;
  onChange: (values: string[]) => void;
}

export const PresetChoices: React.FC<PresetChoicesProps> = ({ name, options, values, multiple = false, exclusiveOption, lockedOption, images, wideImages = false, maxSelections, highlighted, disabled = false, onChange }) => (
  images ? (
    <div role={multiple ? 'group' : 'radiogroup'} aria-label={name} aria-disabled={disabled} style={{ ...surveyStyles.scale, ...(wideImages ? surveyStyles.scaleWide : {}) }}>
      {options.map(option => {
        const checked = values.includes(option);
        const isHighlighted = highlighted === option;
        const full = multiple && !checked && maxSelections !== undefined && values.length >= maxSelections;
        return (
          <button
            key={option}
            type="button"
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={checked}
            aria-disabled={disabled || full}
            disabled={disabled}
            onClick={() => {
              if (disabled) return;
              if (!multiple) onChange([option]);
              else if (checked) onChange(values.filter(value => value !== option));
              else if (!full) onChange([...values, option]);
            }}
            style={{ ...surveyStyles.scaleItem, ...(checked ? surveyStyles.scaleItemChecked : {}), ...(isHighlighted ? surveyStyles.scaleItemHighlighted : {}), ...(full ? surveyStyles.scaleItemFull : {}), ...(disabled ? surveyStyles.disabledButton : {}) }}
          >
            {images[option] && <img src={images[option]} alt="" aria-hidden="true" style={wideImages ? surveyStyles.scaleImageWide : surveyStyles.scaleImage} />}
            <span style={surveyStyles.scaleLabel}>{option}</span>
          </button>
        );
      })}
    </div>
  ) : (
  <fieldset disabled={disabled} style={{ ...surveyStyles.presetGroup, ...(disabled ? surveyStyles.disabledButton : {}) }}>
    {options.map(option => {
      const locked = option === lockedOption;
      const checked = locked || values.includes(option);
      return (
        <label key={option} style={surveyStyles.presetOption}>
          <input
            type={multiple ? 'checkbox' : 'radio'}
            name={name}
            checked={checked}
            disabled={locked}
            onChange={() => {
              if (locked) return;
              if (!multiple) {
                onChange([option]);
                return;
              }
              if (option === exclusiveOption) {
                onChange(checked ? [] : [option]);
                return;
              }
              const withoutExclusive = exclusiveOption ? values.filter(value => value !== exclusiveOption) : values;
              onChange(checked ? withoutExclusive.filter(value => value !== option) : [...withoutExclusive, option]);
            }}
          />
          <span>{option}</span>
        </label>
      );
    })}
  </fieldset>
  )
);

interface NextButtonProps {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

export const NextButton: React.FC<NextButtonProps> = ({ label, disabled = false, onClick }) => (
  <button type="button" onClick={onClick} disabled={disabled} style={{ ...surveyStyles.nextButton, ...(disabled ? surveyStyles.disabledButton : {}) }}>
    {label}
    <FaCircleArrowRight size={ICON_SIZE} aria-hidden="true" style={surveyStyles.buttonIcon} />
  </button>
);
