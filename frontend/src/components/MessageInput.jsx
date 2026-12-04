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
    <div className="ab-card rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="patient-custom-message"
          className="text-sm font-semibold text-[#172B3A]"
        >
          Custom Message or Voice Input
        </label>
        <span className="text-xs font-medium text-[#637381]" aria-live="polite">
          {value.length} / {MAX_CHARACTERS}
        </span>
      </div>

      <textarea
        id="patient-custom-message"
        rows={3}
        value={value}
        onChange={handleTextChange}
        placeholder="Type what you want to communicate..."
        className="ab-input mt-2.5 w-full resize-y rounded-md p-3.5 text-sm sm:text-base"
      />

      <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SpeechControls
          speechRecognition={speechRecognition}
          speechSynthesis={speechSynthesis}
          ttsEnabled={ttsEnabled}
          textToSpeak={previewTextForSpeech}
          readLabel="Listen"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            disabled={!canSend}
            className="ab-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-md px-3.5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Eraser className="h-4 w-4 text-[#516170]" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            className="ab-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-md px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send Request</span>
          </button>
        </div>
      </div>
    </div>
  );
}
