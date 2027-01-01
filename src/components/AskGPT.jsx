import { useEffect, useRef, useState } from 'react';

const HELLO = 'Ask about this problem. I can explain the approach, walk through an example, or unpack the solution.';
const PIN_KEY = 'askgpt-pin';
const ASKGPT_PIN = '0980';

const CHIPS = [
  'Give me a hint without the full solution',
  'Walk through the first example',
  'Explain the approach',
  'Why is this the time complexity?',
];

function loadPin() {
  try {
    return localStorage.getItem(PIN_KEY) || '';
  } catch {
    return '';
  }
}

async function askModel({ message, history, problem, language, solution, pin }) {
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, problem, language, solution, pin }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.detail || data.error || 'Ask failed.');
    err.status = res.status;
    throw err;
  }
  if (!data.text) throw new Error('Empty reply.');
  return data.text;
}

export default function AskGPT({ problem, language, solution }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [pinError, setPinError] = useState('');
  const [pin, setPin] = useState(() => (loadPin() === ASKGPT_PIN ? ASKGPT_PIN : ''));
  const [messages, setMessages] = useState(() => [{ role: 'assistant', text: HELLO }]);
  const listRef = useRef(null);
  const pinRef = useRef(null);
  const requestRef = useRef(0);
  const problemId = problem && problem.id;
  const unlocked = pin === ASKGPT_PIN;

  useEffect(() => {
    requestRef.current += 1;
    setMessages([{ role: 'assistant', text: HELLO }]);
    setDraft('');
    setPending(false);
  }, [problemId]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, pending, open]);

  useEffect(() => {
    if (open && !unlocked && pinRef.current) pinRef.current.focus();
  }, [open, unlocked]);

  function lockAskGPT() {
    setPin('');
    setPinDraft('');
    setPinError('');
    try {
      localStorage.removeItem(PIN_KEY);
    } catch {
      // Ignore storage failures and keep the panel locked in memory.
    }
  }

  function unlockAskGPT(event) {
    event.preventDefault();
    if (pinDraft === ASKGPT_PIN) {
      setPin(ASKGPT_PIN);
      setPinDraft('');
      setPinError('');
      try {
        localStorage.setItem(PIN_KEY, ASKGPT_PIN);
      } catch {
        // Unlock for this visit even if the browser blocks storage.
      }
      return;
    }
    setPinError('Incorrect PIN');
  }

  async function ask(text) {
    const message = String(text || '').trim();
    if (!message || pending || !unlocked) return;
    const history = messages;
    const requestId = requestRef.current;
    setDraft('');
    setMessages((prev) => prev.concat({ role: 'user', text: message }));
    setPending(true);
    try {
      const textOut = await askModel({ message, history, problem, language, solution, pin });
      if (requestId !== requestRef.current) return;
      setMessages((prev) => prev.concat({ role: 'assistant', text: textOut }));
    } catch (err) {
      if (requestId !== requestRef.current) return;
      if (err.status === 401) {
        lockAskGPT();
        return;
      }
      const textOut = err.status === 501
        ? 'Add OPENAI_API_KEY to a .env file in the project root and restart npm run dev.'
        : (err.message || 'Could not reach the tutor.');
      setMessages((prev) => prev.concat({ role: 'assistant', text: textOut }));
    } finally {
      if (requestId === requestRef.current) setPending(false);
    }
  }

  return (
    <div className={'askgpt' + (open ? ' is-open' : '')}>
      {open ? (
        <div className="askgpt-panel" role="dialog" aria-label="AskGPT">
          <div className="askgpt-head">
            <div className="askgpt-brand">
              <span className="askgpt-logo" aria-hidden="true" />
              <div>
                <strong>AskGPT</strong>
                <span>{unlocked ? 'Problem tutor' : 'PIN required'}</span>
              </div>
            </div>
            <button type="button" className="askgpt-close" onClick={() => setOpen(false)} aria-label="Close">
              ×
            </button>
          </div>

          {unlocked ? (
            <>
              <div className="askgpt-log" ref={listRef} aria-live="polite">
                {messages.map((item, index) => (
                  <p key={index} className={'askgpt-msg ' + item.role}>{item.text}</p>
                ))}
                {pending ? <p className="askgpt-msg assistant is-wait">Thinking…</p> : null}
              </div>

              <div className="askgpt-chips">
                {CHIPS.map((chip) => (
                  <button key={chip} type="button" className="askgpt-chip" onClick={() => ask(chip)} disabled={pending}>
                    {chip}
                  </button>
                ))}
              </div>

              <form
                className="askgpt-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  ask(draft);
                }}
              >
                <label className="sr-only" htmlFor="askgpt-input">Question for AskGPT</label>
                <input
                  id="askgpt-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Ask about this problem…"
                  autoComplete="off"
                />
                <button type="submit" className="askgpt-send" disabled={pending || !draft.trim()}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <form className="askgpt-pin" onSubmit={unlockAskGPT}>
              <p>Enter the PIN to use AskGPT.</p>
              <label className="sr-only" htmlFor="askgpt-pin">AskGPT PIN</label>
              <input
                id="askgpt-pin"
                ref={pinRef}
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={8}
                value={pinDraft}
                onChange={(event) => {
                  setPinDraft(event.target.value);
                  setPinError('');
                }}
                placeholder="PIN"
              />
              {pinError ? <p className="askgpt-pin-error">{pinError}</p> : null}
              <button type="submit" className="askgpt-send" disabled={!pinDraft.trim()}>
                Unlock
              </button>
            </form>
          )}
        </div>
      ) : null}

      <button
        type="button"
        className="askgpt-fab"
        aria-expanded={open}
        aria-label={open ? 'Hide AskGPT' : 'AskGPT'}
        onClick={() => setOpen(!open)}
      >
        <span className="askgpt-logo" aria-hidden="true" />
        <span className="askgpt-fab-label">{open ? 'Hide AskGPT' : 'AskGPT'}</span>
      </button>
    </div>
  );
}
