import { useState } from 'react';
import { Building2, Landmark } from 'lucide-react';

const MODE_OPTIONS = {
  hospital: {
    label: { en: 'Hospital', kn: 'ಆಸ್ಪತ್ರೆ', hi: 'अस्पताल' },
    Icon: Building2,
    requests: [
      { id: 'registration', labels: { en: 'Registration', kn: 'ನೋಂದಣಿ', hi: 'पंजीकरण' } },
      { id: 'doctor-assistance', labels: { en: 'Doctor assistance', kn: 'ವೈದ್ಯರ ಸಹಾಯ', hi: 'डॉक्टर की सहायता' } },
      { id: 'laboratory-directions', labels: { en: 'Laboratory directions', kn: 'ಪ್ರಯೋಗಾಲಯದ ದಾರಿ', hi: 'प्रयोगशाला का रास्ता' } },
      { id: 'medicine-questions', labels: { en: 'Medicine-related questions', kn: 'ಔಷಧಿಗಳ ಕುರಿತು ಪ್ರಶ್ನೆಗಳು', hi: 'दवा से जुड़े सवाल' } },
      { id: 'pain-discomfort', labels: { en: 'Pain or discomfort', kn: 'ನೋವು ಅಥವಾ ಅಸ್ವಸ್ಥತೆ', hi: 'दर्द या परेशानी' } },
    ],
  },
  public_service: {
    label: { en: 'Public Service', kn: 'ಸಾರ್ವಜನಿಕ ಸೇವೆ', hi: 'सार्वजनिक सेवा' },
    Icon: Landmark,
    requests: [
      { id: 'registration-assistance', labels: { en: 'Registration assistance', kn: 'ನೋಂದಣಿ ಸಹಾಯ', hi: 'पंजीकरण सहायता' } },
      { id: 'document-submission', labels: { en: 'Document submission', kn: 'ದಾಖಲೆ ಸಲ್ಲಿಕೆ', hi: 'दस्तावेज़ जमा करना' } },
      { id: 'application-status', labels: { en: 'Application status', kn: 'ಅರ್ಜಿಯ ಸ್ಥಿತಿ', hi: 'आवेदन की स्थिति' } },
      { id: 'office-directions', labels: { en: 'Office directions', kn: 'ಕಚೇರಿಯ ದಾರಿ', hi: 'कार्यालय का रास्ता' } },
      { id: 'language-assistance', labels: { en: 'Language assistance', kn: 'ಭಾಷಾ ಸಹಾಯ', hi: 'भाषा सहायता' } },
    ],
  },
};
const COPY = {
  en: { title: 'Choose a service', prompt: 'Select a mode, then choose the help you need.' },
  kn: { title: 'ಸೇವೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ', prompt: 'ಮೊದಲು ಸೇವೆಯ ಪ್ರಕಾರವನ್ನು, ನಂತರ ಬೇಕಾದ ಸಹಾಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' },
  hi: { title: 'सेवा चुनें', prompt: 'पहले सेवा का प्रकार चुनें, फिर ज़रूरी सहायता चुनें।' },
};

export function getServiceRequestLabel(mode, request, language = 'en') {
  const item = MODE_OPTIONS[mode]?.requests.find((option) => option.id === request);
  return item?.labels[language] ?? item?.labels.en ?? '';
}

export default function ServiceMode({ language = 'en', value, onRequestChange }) {
  const [internalMode, setInternalMode] = useState(null);
  const [internalRequest, setInternalRequest] = useState(null);
  const mode = value?.mode ?? internalMode;
  const request = value?.request ?? internalRequest;
  const selectedOption = mode ? MODE_OPTIONS[mode] : null;
  const copy = COPY[language] ?? COPY.en;

  function publish(nextMode, nextRequest) {
    const requestLabel = getServiceRequestLabel(nextMode, nextRequest, language);
    onRequestChange?.({ mode: nextMode, request: nextRequest, requestLabel, language });
  }

  function chooseMode(nextMode) {
    if (value == null) {
      setInternalMode(nextMode);
      setInternalRequest(null);
    }
    publish(nextMode, null);
  }

  function chooseRequest(nextRequest) {
    if (value == null) setInternalRequest(nextRequest);
    publish(mode, nextRequest);
  }

  return (
    <section className="w-full max-w-5xl space-y-4" aria-labelledby="service-mode-title">
      <div>
        <h2 id="service-mode-title" className="text-xl font-bold text-slate-950">{copy.title}</h2>
        <p className="mt-1 text-slate-700">{copy.prompt}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Object.entries(MODE_OPTIONS).map(([id, item]) => {
          const Icon = item.Icon;
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => chooseMode(id)}
              className={[
                'flex min-h-16 items-center gap-3 rounded-xl border-2 p-4 text-lg font-bold focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700',
                active ? 'border-teal-800 bg-teal-50' : 'border-slate-300 bg-white hover:border-teal-700',
              ].join(' ')}
            >
              <Icon aria-hidden="true" className="h-7 w-7 text-teal-800" />
              {item.label[language] ?? item.label.en}
            </button>
          );
        })}
      </div>
      {selectedOption && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {selectedOption.requests.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={request === item.id}
              onClick={() => chooseRequest(item.id)}
              className={[
                'min-h-14 rounded-xl border-2 p-4 text-left font-semibold focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700',
                request === item.id ? 'border-teal-800 bg-teal-50' : 'border-slate-300 bg-white hover:border-teal-700',
              ].join(' ')}
            >
              {item.labels[language] ?? item.labels.en}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
