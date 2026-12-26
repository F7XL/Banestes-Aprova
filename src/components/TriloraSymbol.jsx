import React from 'react';

export default function TriloraSymbol({
  className = '',
  title,
  size,
  ...props
}) {
  const labelled = Boolean(title);
  const classes = ['trilora-symbol', className].filter(Boolean).join(' ');

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={classes}
      role={labelled ? 'img' : undefined}
      aria-label={labelled ? title : undefined}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
      {...props}
    >
      <path fill="var(--primary)" d="M6 17 H36 V27 H27 V55 H17 V27 H6 Z" />
      <path fill="var(--primary)" d="M33 27 V17 H40 L54 7 V17 L42 26 V27 Z" />
      <circle cx="54" cy="8" r="5" fill="var(--link)" />
    </svg>
  );
}
