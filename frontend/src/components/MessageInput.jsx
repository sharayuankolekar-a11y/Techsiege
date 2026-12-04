import { Eraser, Send } from 'lucide-react';
import { SpeechControls } from './SpeechControls';

const MAX_CHARACTERS = 400;

export function MessageInput({
  value,
  onChange,
  onClear,
  onSend,
  speechRecognition,
  speechSynthesis,
  ttsEnabled,
  previewTextForSpeech,
  canSend,
}) {
  const handleTextChange = (event) => {
    const nextValue = event.target.value.slice(0, MAX_CHARACTERS);
    onChange(nextValue);
  };

  return (
    <div className="ab-card rounded-2xl p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="patient-custom-message"
          className="text-base font-bold text-slate-900"
        >
          Custom Message or Voice Input
        </label>
        <span className="text-xs font-semibold text-slate-500" aria-live="polite">
          {value.length} / {MAX_CHARACTERS} characters
        </span>
      </div>

      <textarea
        id="patient-custom-message"
        rows={4}
        value={value}
        onChange={handleTextChange}
        placeholder="Type what you want to communicate..."
        className="mt-3 w-full resize-y rounded-xl border border-slate-300 bg-slate-50/70 p-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0F294A] focus:bg-white focus:outline-none"
      />

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <SpeechControls
          speechRecognition={speechRecognition}
          speechSynthesis={speechSynthesis}
          ttsEnabled={ttsEnabled}
          textToSpeak={previewTextForSpeech}
          readLabel="Listen to Message"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onClear}
            disabled={!canSend}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F294A] px-6 py-2.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#173a66] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send Request</span>
          </button>
        </div>
      </div>
    </div>
  );
}
