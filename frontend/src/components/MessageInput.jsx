import { Eraser, Mic, MicOff, Send, Trash2 } from 'lucide-react';
import { SpeechControls } from './SpeechControls';

const MAX_CHARACTERS = 400;
const RECORDER_COPY = {
  en: { record: 'Record voice message', stop: 'Stop recording', recording: 'Recording', preparing: 'Preparing audio…', preview: 'Voice recording preview', remove: 'Remove recording', unsupported: 'Audio recording is not supported in this browser. Try Chrome or Edge.', 'permission-denied': 'Microphone access was blocked. Allow microphone access for this site, then try again.', 'device-error': 'Could not start recording. Check your microphone and try again.', failed: 'Recording could not be completed. Please try again.', empty: 'No audio was captured. Please try again.', 'too-large': 'Recording is too large to attach. Please record a shorter message.' },
  kn: { record: 'ಧ್ವನಿ ಸಂದೇಶವನ್ನು ರೆಕಾರ್ಡ್ ಮಾಡಿ', stop: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ', recording: 'ರೆಕಾರ್ಡಿಂಗ್ ನಡೆಯುತ್ತಿದೆ', preparing: 'ಆಡಿಯೊ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ…', preview: 'ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಪೂರ್ವವೀಕ್ಷಣೆ', remove: 'ರೆಕಾರ್ಡಿಂಗ್ ತೆಗೆದುಹಾಕಿ', unsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಆಡಿಯೊ ರೆಕಾರ್ಡಿಂಗ್ ಬೆಂಬಲಿತವಲ್ಲ. Chrome ಅಥವಾ Edge ಬಳಸಿ.', 'permission-denied': 'ಮೈಕ್ರೊಫೋನ್ ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಈ ಸೈಟ್‌ಗೆ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', 'device-error': 'ರೆಕಾರ್ಡಿಂಗ್ ಪ್ರಾರಂಭವಾಗಲಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', failed: 'ರೆಕಾರ್ಡಿಂಗ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', empty: 'ಯಾವುದೇ ಧ್ವನಿ ದಾಖಲಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', 'too-large': 'ರೆಕಾರ್ಡಿಂಗ್ ತುಂಬಾ ದೊಡ್ಡದಾಗಿದೆ. ಚಿಕ್ಕ ಸಂದೇಶವನ್ನು ರೆಕಾರ್ಡ್ ಮಾಡಿ.' },
  hi: { record: 'आवाज़ रिकॉर्ड करें', stop: 'रिकॉर्डिंग रोकें', recording: 'रिकॉर्ड हो रहा है', preparing: 'ऑडियो तैयार हो रहा है…', preview: 'आवाज़ की रिकॉर्डिंग सुनें', remove: 'रिकॉर्डिंग हटाएँ', unsupported: 'इस ब्राउज़र में ऑडियो रिकॉर्डिंग समर्थित नहीं है। Chrome या Edge आज़माएँ।', 'permission-denied': 'माइक्रोफ़ोन की अनुमति नहीं मिली। इस साइट के लिए अनुमति देकर फिर कोशिश करें।', 'device-error': 'रिकॉर्डिंग शुरू नहीं हो सकी। माइक्रोफ़ोन जाँचकर फिर कोशिश करें।', failed: 'रिकॉर्डिंग पूरी नहीं हो सकी। फिर कोशिश करें।', empty: 'कोई आवाज़ रिकॉर्ड नहीं हुई। फिर कोशिश करें।', 'too-large': 'रिकॉर्डिंग बहुत बड़ी है। छोटा संदेश रिकॉर्ड करें।' },
};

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
  language = 'en',
  audioRecording = '',
  recordingError = '',
  isRecording = false,
  isPreparingRecording = false,
  recordingDuration = 0,
  onStartRecording,
  onStopRecording,
  onRemoveRecording,
}) {
  const copy = RECORDER_COPY[language] ?? RECORDER_COPY.en;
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

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={isRecording ? onStopRecording : onStartRecording}
            disabled={isPreparingRecording}
            aria-pressed={isRecording}
            className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60 ${isRecording ? 'bg-rose-700 hover:bg-rose-800' : 'bg-[#0D7A73] hover:bg-[#0b655f]'}`}
          >
            {isRecording ? <MicOff className="h-4 w-4" aria-hidden="true" /> : <Mic className="h-4 w-4" aria-hidden="true" />}
            <span>{isRecording ? copy.stop : copy.record}</span>
          </button>
          {isRecording && (
            <span className="text-sm font-semibold text-rose-800" role="status" aria-live="polite">
              {copy.recording} · {String(Math.floor(recordingDuration / 60)).padStart(2, '0')}:{String(recordingDuration % 60).padStart(2, '0')} / 01:00
            </span>
          )}
          {isPreparingRecording && <span className="text-sm text-slate-600" role="status">{copy.preparing}</span>}
        </div>

        {audioRecording && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="patient-voice-preview">{copy.preview}</label>
            <audio id="patient-voice-preview" controls src={audioRecording} className="max-w-full" />
            <button
              type="button"
              onClick={onRemoveRecording}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {copy.remove}
            </button>
          </div>
        )}

        {recordingError && (
          <p className="mt-3 text-sm font-medium text-rose-800" role="alert">
            {copy[recordingError] ?? copy.failed}
          </p>
        )}
      </div>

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
