import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

// TODO:: Add verifyOtp as prop and should take a function
export function CustomOtpInput({ otpLength = 6 }: { otpLength?: number }) {
  const [error, setError] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verified, setVerified] = useState<boolean>(false);

  const [otp, setOtp] = useState(Array(otpLength).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  function handleOnChange(value: string, i: number) {
    if (isNaN(value)) return;
    const newValue = value.trim();
    const newOtp = [...otp];
    newOtp[i] = newValue.slice(-1);
    setOtp(newOtp);
    if (newValue) focusInput(i + 1);
  }

  function focusInput(index: number) {
    if (index >= 0) {
      if (index > otpLength) index = otpLength - 1;
      inputRefs.current[index]?.focus();
    }
  }

  function handleOnKeyUp(event: KeyboardEvent, i: number) {
    if (event.key === 'Backspace' && i !== 0) {
      focusInput(i - 1);
    }
  }

  function handleOnPaste(event: ClipboardEvent) {
    event.preventDefault();
    const textToPaste = event.clipboardData.getData('text/plain').trim();
    const inputIndex = event.target.id?.split('_')[1];
    if (Number.isNaN(parseInt(textToPaste))) {
      console.log('its not a number');
      setError('pasted value is not a number');
      return;
    }
    const newOtp = textToPaste.split('').slice(0, otpLength);
    const oldOtp = otp.slice(0, +inputIndex);
    setOtp([...oldOtp, ...newOtp].slice(0, otpLength));
    focusInput(inputIndex + newOtp);
  }

  const handleVerify = useCallback(
    async function (otp: string) {
      try {
        if (otp.length !== otpLength) {
          throw new Error('Invalid OTP! Try Again');
        }
        setIsVerifying(true);
        setVerified(false);
        await new Promise((res, rej) => {
          setTimeout(() => {
            if (otp == '998998') {
              res(setVerified(true));
            } else {
              rej(new Error('Invalid OTP'));
            }
          }, 2000);
        });
      } catch (error) {
        console.log(error);
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError('An unknown error occurred');
        }
      } finally {
        setIsVerifying(false);
      }
    },
    [otpLength]
  );

  useEffect(() => {
    focusInput(0);
  }, []);

  useEffect(() => {
    if (error) {
      setTimeout(() => setError(''), 2500);
    }
  }, [error]);

  return (
    <>
      <div className="xs:w-lg w-full h-max bg-white rounded-sm py-14 xs:px-20 px-5">
        <h2 className="text-2xl font-bold mb-4">Verify OTP</h2>
        <p className="mb-4">Your Code was sent to you via email/sms</p>
        <div className="mb-4" onPaste={(e) => handleOnPaste(e)}>
          {otp?.map((val, i) => (
            <input
              type="text"
              name={`otp_${i}`}
              id={`otp_${i}`}
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              minLength={1}
              maxLength={2}
              className="bg-white rounded-sm w-7 xs:w-10 h-12 
              border-[1px] m-1 text-center border-[#d5d5d5]"
              value={otp[i]}
              onChange={(e) => handleOnChange(e.target.value, i)}
              onKeyUp={(e) => handleOnKeyUp(e, i)}
            />
          ))}
        </div>
        <button
          className="py-2 px-4 bg-my-blue text-white rounded-sm mb-4 hover:cursor-pointer"
          onClick={() => handleVerify(otp.join(''))}
        >
          Verify {isVerifying && <FontAwesomeIcon icon={faSpinner} spin />}
        </button>
        {verified && (
          <div className="my-2 text-center text-green-600">OTP is verified</div>
        )}
        {!!error.length && <p className="text-red-500 my-2">{error}</p>}
        <p>
          Didn't receive code?{' '}
          <span className="text-blue-500 cursor-pointer">Resend OTP</span>
        </p>
      </div>
    </>
  );
}
