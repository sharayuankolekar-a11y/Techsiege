import { Mic, MicOff, Square, Volume2, VolumeX } from 'lucide-react';

export function SpeechControls({
  speechRecognition,
  speechSynthesis,
  ttsEnabled,
  textToSpeak,
  readLabel = 'Read Aloud',
}) {
  const {
    isSupported: micSupported,
    isListening,
    error: micError,
    startListening,
    stopListening,
  } = speechRecognition;

  const {
    isSupported: ttsSupported,
    isSpeaking,
    speak,
    stop,
  } = speechSynthesis;

  const handleSpeakerClick = () => {
    if (isSpeaking) {
      stop();
      return;
    }
    if (textToSpeak && textToSpeak.trim()) {
      speak(textToSpeak);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          disabled={!micSupported}
          aria-pressed={isListening}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
            !micSupported
              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
              : isListening
              ? 'border-rose-700 bg-rose-700 text-white hover:bg-rose-800'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4" aria-hidden="true" />
              <span>Stop Listening</span>
              <span className="ml-1 inline-block h-2 w-2 rounded-full bg-white animate-pulse" />
            </>
          ) : (
            <>
              <Mic className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
              <span>{micSupported ? 'Speak Message' : 'Voice Input Unavailable'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleSpeakerClick}
          disabled={!ttsSupported || !ttsEnabled || !textToSpeak?.trim()}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
            !ttsSupported || !ttsEnabled || !textToSpeak?.trim()
              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
              : isSpeaking
              ? 'border-[#0D7A73] bg-[#0D7A73] text-white hover:bg-[#0b655f]'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          {!ttsEnabled ? (
            <>
              <VolumeX className="h-4 w-4" aria-hidden="true" />
              <span>Speech Disabled</span>
            </>
          ) : isSpeaking ? (
            <>
              <Square className="h-4 w-4" aria-hidden="true" />
              <span>Stop Reading</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
              <span>{readLabel}</span>
            </>
          )}
        </button>
      </div>

      {isListening && (
        <p className="text-sm font-medium text-rose-700" role="status" aria-live="polite">
          Listening... speak clearly into your microphone.
        </p>
      )}

      {!micSupported && (
        <p className="text-xs font-medium text-slate-500">
          Speech input is not supported by this browser. Manual typing and pictogram cards are always available.
        </p>
      )}

      {micError && (
        <p className="text-sm font-medium text-amber-800" role="alert">
          {micError}
        </p>
      )}
    </div>
  );
}
