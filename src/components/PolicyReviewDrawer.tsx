import { useState } from 'react';
import { BookOpen, Loader2, Send } from 'lucide-react';
import { apiUrl, readApiJson } from '../lib/runtimeUrls';

interface PolicyReviewDrawerProps {
  defaultTopic?: string;
}

const SUGGESTED_PROMPTS = [
  'Why do investment values move up and down?',
  'How does the mutual referral free spin work?',
  'Does a plan name mean I directly own company shares?',
];

export function PolicyReviewPanel({ defaultTopic = 'general' }: PolicyReviewDrawerProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submitQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 4) {
      setError('Please enter a short question first.');
      return;
    }

    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const response = await fetch(apiUrl('/api/review'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, topic: defaultTopic }),
      });
      const parsed = await readApiJson<{ answer?: string }>(response);
      const data = parsed.data;

      if (!response.ok || !data?.answer) {
        setError('Answers are temporarily unavailable. Please browse the FAQs above.');
        return;
      }

      setAnswer(data.answer);
    } catch {
      setError('Unable to load an answer right now. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-label="Have a question" className="aura-surface rounded-lg p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <BookOpen className="mt-1 h-5 w-5 shrink-0 text-[#0F2942]" aria-hidden="true" />
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Have a question?</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#475569]">
            Ask about membership tiers, referral rules, or investment risks. General information only.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => {
              setQuestion(prompt);
              void submitQuestion(prompt);
            }}
            className="rounded-md border border-[#CBD5E1] bg-[#F8F9FA] px-3 py-1.5 text-left text-xs font-medium text-[#334155] transition-colors hover:border-[#0F2942] hover:bg-white hover:text-[#0F2942] cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitQuestion(question);
        }}
        className="mt-5 flex flex-col gap-3 sm:flex-row"
      >
        <label htmlFor="policy-question-input" className="sr-only">
          Your question
        </label>
        <input
          id="policy-question-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type your question..."
          className="aura-input flex-1 min-h-[44px] rounded-md px-4 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="aura-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-5 text-sm font-medium disabled:opacity-65 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Checking
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Ask
            </>
          )}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}

      {answer && (
        <div className="mt-5 rounded-md border border-[#E2E6EC] bg-[#F8F9FA] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F2942]">Response</p>
          <div className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
            {answer}
          </div>
        </div>
      )}
    </section>
  );
}
