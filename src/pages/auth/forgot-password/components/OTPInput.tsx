import React, { useRef, useState, useEffect } from 'react';

interface OTPInputProps {
  value: string;
  onChange: (otp: string) => void;
  length?: number;
  onComplete?: (otp: string) => void;
  error?: boolean;
}

const OTPInput: React.FC<OTPInputProps> = ({
  value,
  onChange,
  length = 6,
  onComplete,
  error = false
}) => {
  const [otp, setOtp] = useState<string[]>(new Array(length).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Initialize refs array
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
  }, [length]);

  // Update internal state when prop value changes
  useEffect(() => {
    if (value) {
      const otpArray = value.split('').concat(new Array(length).fill('')).slice(0, length);
      setOtp(otpArray);
    }
  }, [value, length]);

  const handleChange = (element: HTMLInputElement, index: number) => {
    const val = element.value.replace(/[^0-9]/g, ''); // Only allow numbers

    if (val.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = val;
      setOtp(newOtp);

      const otpString = newOtp.join('');
      onChange(otpString);

      // Move to next input if current field is filled
      if (val && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      // Call onComplete when all fields are filled
      if (otpString.length === length && onComplete) {
        onComplete(otpString);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    // Move to previous input on backspace if current input is empty
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    // Move to next input on arrow right
    if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Move to previous input on arrow left
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').replace(/[^0-9]/g, '');

    if (paste.length >= length) {
      const newOtp = paste.substring(0, length).split('');
      setOtp(newOtp);
      onChange(paste.substring(0, length));

      // Focus the last input
      inputRefs.current[length - 1]?.focus();

      if (onComplete) {
        onComplete(paste.substring(0, length));
      }
    }
  };

  return (
    <div className="flex gap-2 justify-center">
      {otp.map((digit, index) => (
        <input
          key={index}
          ref={(ref) => void (inputRefs.current[index] = ref)}
          type="text"
          inputMode="numeric"
          value={digit}
          onChange={(e) => handleChange(e.target, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          className={`w-12 h-12 text-center text-lg font-semibold border-2 rounded-lg focus:outline-none focus:ring-2 transition-all ${error
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-[var(--primary-color)] focus:border-[var(--primary-color)] focus:ring-[var(--primary-color)]/20'
            } ${digit ? 'bg-gray-50' : 'bg-background'}`}
          maxLength={1}
        />
      ))}
    </div>
  );
};

export default OTPInput;