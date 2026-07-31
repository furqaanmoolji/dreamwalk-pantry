import type { InputHTMLAttributes } from 'react';

type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

/** Pantry Board — text input. Rounded-2xl, subtle navy fill, magenta focus ring. */
export function TextInput({ className = '', type = 'text', ...rest }: TextInputProps) {
  return (
    <input
      type={type}
      className={`w-full px-4 py-3 min-h-[44px] rounded-2xl border border-[rgba(27,39,66,0.08)] bg-[rgba(27,39,66,0.04)] text-sm text-[#1b2742] placeholder-[rgba(27,39,66,0.4)] transition-all duration-200 focus:outline-none focus:bg-white focus:border-[#ff0a5f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] ${className}`}
      {...rest}
    />
  );
}

export default TextInput;
