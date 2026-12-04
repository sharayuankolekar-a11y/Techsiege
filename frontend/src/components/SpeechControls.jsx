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
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          disabled={!micSupported}
          aria-pressed={isListening}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
            !micSupported
              ? 'cursor-not-allowed border-[#E1E8ED] bg-[#E8EEF3] text-[#637381]'
              : isListening
              ? 'border-[#9E2A22] bg-[#9E2A22] text-[#FFFFFF]'
              : 'border-[#CBD6DF] bg-[#FFFFFF] text-[#172B3A] hover:bg-[#F3F6F8]'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4" aria-hidden="true" />
              <span>Stop Listening</span>
            </>
          ) : (
            <>
              <Mic className="h-4 w-4 text-[#245B85]" aria-hidden="true" />
              <span>{micSupported ? 'Voice Input' : 'Voice Unavailable'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleSpeakerClick}
          disabled={!ttsSupported || !ttsEnabled || !textToSpeak?.trim()}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
            !ttsSupported || !ttsEnabled || !textToSpeak?.trim()
              ? 'cursor-not-allowed border-[#E1E8ED] bg-[#E8EEF3] text-[#637381]'
              : isSpeaking
              ? 'border-[#245B85] bg-[#245B85] text-[#FFFFFF]'
              : 'border-[#CBD6DF] bg-[#FFFFFF] text-[#172B3A] hover:bg-[#F3F6F8]'
          }`}
        >
          {!ttsEnabled ? (
            <>
              <VolumeX className="h-4 w-4" aria-hidden="true" />
              <span>Audio Off</span>
            </>
          ) : isSpeaking ? (
            <>
              <Square className="h-4 w-4" aria-hidden="true" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-[#245B85]" aria-hidden="true" />
              <span>{readLabel}</span>
            </>
          )}
        </button>
      </div>

      {isListening && (
        <p className="text-xs font-medium text-[#9E2A22]" role="status" aria-live="polite">
          Listening... speak clearly into your microphone.
        </p>
      )}

      {micError && (
        <p className="text-xs font-medium text-[#8A5300]" role="alert">
          {micError}
        </p>
      )}
    </div>
  );
}
