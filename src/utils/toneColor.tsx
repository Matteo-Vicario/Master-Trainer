import React from 'react';

const TONE_1 = /[āēīōūǖĀĒĪŌŪǕ]/;
const TONE_2 = /[áéíóúǘÁÉÍÓÚǗ]/;
const TONE_3 = /[ǎěǐǒǔǚǍĚǏǑǓǙ]/;
const TONE_4 = /[àèìòùǜÀÈÌÒÙǛ]/;

function detectToneClass(token: string): string {
  if (TONE_1.test(token)) return 'tone-1';
  if (TONE_2.test(token)) return 'tone-2';
  if (TONE_3.test(token)) return 'tone-3';
  if (TONE_4.test(token)) return 'tone-4';
  if (/[a-zA-ZüÜ]/.test(token)) return 'tone-5';
  return '';
}

interface PinyinTextProps {
  text: string;
  toneColors: boolean;
  className?: string;
}

export const PinyinText: React.FC<PinyinTextProps> = ({ text, toneColors, className }) => {
  if (!toneColors) {
    return <span className={className}>{text}</span>;
  }

  const parts = text.split(/([A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛüÜ]+)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const cls = detectToneClass(part);
        if (!cls) return <React.Fragment key={idx}>{part}</React.Fragment>;
        return (
          <span key={idx} className={cls}>
            {part}
          </span>
        );
      })}
    </span>
  );
};
