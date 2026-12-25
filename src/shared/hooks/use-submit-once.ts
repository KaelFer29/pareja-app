import { useRef } from 'react';

type Submit = (allowAgain: () => void) => void;

export function useSubmitOnce() {
  const isSubmitting = useRef(false);

  return function submitOnce(submit: Submit) {
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    submit(() => {
      isSubmitting.current = false;
    });
  };
}
