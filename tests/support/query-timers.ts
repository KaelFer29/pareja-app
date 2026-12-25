import { timeoutManager } from '@tanstack/react-query';

type NodeTimer = { unref: () => void };

function withoutHoldingTheProcess<Timer>(timer: Timer) {
  (timer as unknown as NodeTimer).unref();
  return timer;
}

export function releaseQueryTimers() {
  timeoutManager.setTimeoutProvider({
    setTimeout: (callback, delay) => withoutHoldingTheProcess(setTimeout(callback, delay)),
    clearTimeout: (timer) => clearTimeout(timer),
    setInterval: (callback, delay) => withoutHoldingTheProcess(setInterval(callback, delay)),
    clearInterval: (timer) => clearInterval(timer),
  });
}
