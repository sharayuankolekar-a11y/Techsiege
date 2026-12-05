import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eraser,
  Globe,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Sparkles,
  Square,
  UserRound,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { COMMUNICATION_OPTIONS, LANGUAGE_OPTIONS } from '../data/communicationOptions';
import { CommunicationPictogram } from './CommunicationPictogram';
import { StatusBadge } from './StatusBadge';

function getLanguageDisplay(code) {
  const safeCode = code || 'en';
  const match = LANGUAGE_OPTIONS.find((item) => item.code === safeCode);
  return match ? `${match.label} · ${safeCode.toUpperCase()}` : safeCode.toUpperCase();
}

function getCommunicationStatusBadge(request) {
  if (!request) return 'waiting';
  if (request.patientFeedback === 'understood') return 'understood';
  if (request.staffResponse && request.status === 'responded') return 'received';
  return request.deliveryStage === 'received' ? 'received' : 'waiting';
}

function getSideVideoState({
  isLocalSide,
  isJoined,
  isJoining,
  callStatus,
  hasLocalVideo,
  isCameraOff,
  permissionError,
  remoteParticipant,
  remoteStream,
  participantLabel,
}) {
  if (isLocalSide) {
    if (!isJoined && !isJoining) {
      return {
        isLive: false,
        statusLabel: 'Camera Offline',
        placeholderTitle: `${participantLabel} camera not started`,
        placeholderDetail:
          permissionError || 'Click "Join Video Call" to enable your live camera and microphone.',
      };
    }
    if (isJoining && !hasLocalVideo) {
      return {
        isLive: false,
        statusLabel: 'Requesting Camera',
        placeholderTitle: 'Requesting camera and microphone permission...',
        placeholderDetail: 'Accept the browser prompt to share your live camera feed.',
      };
    }
    if (!hasLocalVideo) {
      return {
        isLive: false,
        statusLabel: 'Camera Unavailable',
        placeholderTitle: 'Local camera unavailable',
        placeholderDetail:
          permissionError || 'No active video track. Text and speech communication remain active.',
      };
    }
    if (isCameraOff) {
      return {
        isLive: false,
        statusLabel: 'Camera Off',
        placeholderTitle: 'Your camera is turned off',
        placeholderDetail: 'Click "Camera On" in the call bar to resume video.',
      };
    }
    return {
      isLive: true,
      statusLabel: 'Live Camera Active',
      placeholderTitle: '',
      placeholderDetail: '',
    };
  }

  if (!isJoined) {
    return {
      isLive: false,
      statusLabel: 'Disconnected',
      placeholderTitle: `Waiting to join call with ${participantLabel}`,
      placeholderDetail: 'Join the video call session to connect with the other participant.',
    };
  }
  if (!remoteParticipant) {
    return {
      isLive: false,
      statusLabel: 'Waiting for Peer',
      placeholderTitle: `Waiting for ${participantLabel} to join`,
      placeholderDetail: `No remote ${participantLabel.toLowerCase()} session is active yet.`,
    };
  }
  if (!remoteParticipant.mediaState?.inCall) {
    return {
      isLive: false,
      statusLabel: 'Peer Video Off',
      placeholderTitle: `Waiting for ${participantLabel} to start video`,
      placeholderDetail: `${participantLabel} is connected to the consultation room and can join video anytime.`,
    };
  }
  if (
    remoteParticipant.mediaState?.cameraError &&
    remoteParticipant.mediaState?.videoEnabled === false
  ) {
    return {
      isLive: false,
      statusLabel: 'Remote Camera Unavailable',
      placeholderTitle: `${participantLabel} camera unavailable`,
      placeholderDetail: remoteParticipant.mediaState.cameraError,
    };
  }
  if (remoteParticipant.mediaState?.videoEnabled === false) {
    return {
      isLive: false,
      statusLabel: 'Remote Camera Off',
      placeholderTitle: `${participantLabel} turned off their camera`,
      placeholderDetail: 'Audio and translated text communication remain active.',
    };
  }

  const remoteVideoTracks = remoteStream ? remoteStream.getVideoTracks() : [];
  const hasLiveRemoteTrack = remoteVideoTracks.some((t) => t.readyState === 'live');
  if (!remoteStream || !hasLiveRemoteTrack) {
    return {
      isLive: false,
      statusLabel: callStatus === 'error' ? 'Connection Failed' : 'Connecting Video...',
      placeholderTitle:
        callStatus === 'error'
          ? `Unable to connect ${participantLabel} video`
          : `Connecting to ${participantLabel} camera...`,
      placeholderDetail:
        callStatus === 'error'
          ? 'Peer-to-peer video could not connect (possible firewall/NAT without TURN). Text communication remains active.'
          : 'Exchanging WebRTC offer/answer and ICE candidates...',
    };
  }

  return {
    isLive: true,
    statusLabel: callStatus === 'connected' ? 'Live Connected' : 'Receiving Video',
    placeholderTitle: '',
    placeholderDetail: '',
  };
}

function VideoFeedBox({ stream, muted = false, isLive, statusTitle, statusDetail, label }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const nextStream = stream || null;
    if (el.srcObject !== nextStream) {
      el.srcObject = nextStream;
    }
    if (nextStream) {
      el.play().catch(() => {});
    }
  }, [stream, isLive]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-md border border-[#1E3A5F] bg-[#0F2036]">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        aria-label={label}
        className={`h-full w-full object-cover transition-opacity duration-150 ${
          isLive ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      {!isLive && (
        <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center px-4 py-5 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2C4F7B] bg-[#163050] text-[#9AB0C7]">
            <VideoOff className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-xs font-semibold text-[#FFFFFF]">{statusTitle}</p>
          <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-[#B6C7DA]">
            {statusDetail}
          </p>
        </div>
      )}
    </div>
  );
}

function LanguageBadgeOrSelect({ value, onChange, ariaLabel, tone = 'navy' }) {
  const borderClass = tone === 'teal' ? 'border-[#A8DFD8] text-[#0D6E6B]' : 'border-[#C4D8EA] text-[#245B85]';
  if (!onChange) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded border bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold ${borderClass}`}
      >
        <Globe className="h-3 w-3" aria-hidden="true" />
        <span>{getLanguageDisplay(value)}</span>
      </span>
    );
  }

  return (
    <label className={`inline-flex items-center gap-1 rounded border bg-[#FFFFFF] px-2 py-1 text-[11px] font-semibold ${borderClass}`}>
      <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-[11px] font-semibold focus:outline-none"
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function SpeechCaptureBar({
  title,
  controls,
  sendLabel = 'Send',
  tone = 'navy',
}) {
  if (!controls) return null;
  const boxClass =
    tone === 'teal'
      ? 'border-[#CBECE8] bg-[#F4FBF9]'
      : 'border-[#DCE7F2] bg-[#F8FBFE]';
  const headingClass = tone === 'teal' ? 'text-[#0D6E6B]' : 'text-[#245B85]';

  return (
    <div className={`rounded-md border p-3 ${boxClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-semibold uppercase tracking-wider ${headingClass}`}>
            {title} ({(controls.languageCode || 'en').toUpperCase()})
          </span>
          {controls.isListening && (
            <span className="inline-flex items-center gap-1 rounded bg-[#DDF3F0] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0D6E6B]">
              Listening...
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!controls.isSupported}
            onClick={controls.isListening ? controls.stopListening : controls.startListening}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
              controls.isListening ? 'bg-[#B83227] text-[#FFFFFF]' : 'ab-btn-secondary'
            } disabled:opacity-50`}
          >
            {controls.isListening ? (
              <>
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Stop Mic</span>
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Speak</span>
              </>
            )}
          </button>

          {controls.onInsertDraft && controls.hasDraft && (
            <button
              type="button"
              onClick={controls.onInsertDraft}
              className="ab-btn-secondary inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs"
            >
              <span>Use in Draft</span>
            </button>
          )}

          {controls.hasDraft && controls.onSendDraft && (
            <button
              type="button"
              disabled={controls.isSending}
              onClick={controls.onSendDraft}
              className="ab-btn-primary inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1 text-xs disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{controls.isSending ? 'Sending...' : sendLabel}</span>
            </button>
          )}

          {controls.hasDraft && controls.onReset && (
            <button
              type="button"
              onClick={controls.onReset}
              aria-label="Clear spoken transcript"
              className="ab-btn-secondary inline-flex min-h-[34px] items-center gap-1 rounded-md px-2 py-1 text-xs"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {!controls.isSupported && (
        <p className="mt-1.5 text-[11px] font-medium text-[#8A5300]">
          Browser speech recognition is unavailable here. Use text input below.
        </p>
      )}
      {controls.error && (
        <p className="mt-1.5 text-xs font-semibold text-[#9E2A22]" role="alert">
          {controls.error}
        </p>
      )}
    </div>
  );
}

function LiveSpeechPanelCard({
  speakerLabel,
  speechState,
  translationState,
  tone = 'navy',
  canPlayTranslatedAudio = false,
  ttsControls = null,
}) {
  if (!speechState) return null;
  const combined =
    speechState.combinedText ||
    speechState.text ||
    `${speechState.finalText || ''} ${speechState.interimText || ''}`.trim();
  if (!combined) return null;

  const sourceLang = speechState.sourceLanguage || speechState.language || 'en';
  const targetLang =
    translationState?.targetLanguage || speechState.targetLanguage || 'en';
  const status =
    translationState?.status || translationState?.translationStatus || 'idle';
  const translatedText = translationState?.translatedText || '';

  const textForPlayback =
    status === 'success' && translatedText
      ? translatedText
      : sourceLang === targetLang
        ? combined
        : '';

  const cardTone =
    tone === 'teal'
      ? 'border-[#159A96] bg-[#ECF8F6]'
      : 'border-[#245B85] bg-[#EFF5FA]';
  const dividerTone = tone === 'teal' ? 'border-[#BEE6E1]' : 'border-[#C4D8EA]';

  return (
    <div className={`space-y-2 rounded-md border border-dashed p-3 ${cardTone}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#142B4A]">
          Speaking: {speakerLabel} ({sourceLang.toUpperCase()})
        </span>
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
            speechState.interimText
              ? 'bg-[#FEF6E6] text-[#8A5300]'
              : 'bg-[#DDF3F0] text-[#0D6E6B]'
          }`}
        >
          {speechState.interimText ? 'Interim (Speaking...)' : 'Confirmed Final'}
        </span>
      </div>

      <p className="text-sm font-medium text-[#172B3A]">
        {speechState.finalText && (
          <span className="font-semibold">{speechState.finalText} </span>
        )}
        {speechState.interimText && (
          <span className="italic text-[#516170]">{speechState.interimText}</span>
        )}
        {!speechState.finalText && !speechState.interimText && combined}
      </p>

      <div className={`border-t pt-2 text-xs ${dividerTone}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {sourceLang === targetLang ? (
              <p className="text-[#172B3A]">
                <span className="font-semibold text-[#0D6E6B]">
                  Live Text ({targetLang.toUpperCase()}):{' '}
                </span>
                {combined}
              </p>
            ) : status === 'translating' ? (
              <span className="font-medium text-[#245B85]">
                Translating {sourceLang.toUpperCase()} &rarr; {targetLang.toUpperCase()}...
              </span>
            ) : status === 'success' && translatedText ? (
              <p className="text-[#172B3A]">
                <span className="font-semibold text-[#0D6E6B]">
                  Live Translation ({targetLang.toUpperCase()}):{' '}
                </span>
                {translatedText}
              </p>
            ) : status === 'unavailable' ? (
              <p className="font-semibold text-[#8A5300]">
                Translation unavailable ({sourceLang.toUpperCase()} &rarr;{' '}
                {targetLang.toUpperCase()}). Original speech preserved.
              </p>
            ) : (
              <span className="text-[#516170]">
                {speechState.interimText
                  ? 'Listening — translating once sentence finishes...'
                  : 'Waiting for translation...'}
              </span>
            )}
          </div>

          {canPlayTranslatedAudio && ttsControls && textForPlayback && (
            <button
              type="button"
              disabled={!ttsControls.isSupported || ttsControls.isMuted}
              onClick={() =>
                ttsControls.isSpeaking
                  ? ttsControls.onStop()
                  : ttsControls.onPlayText(textForPlayback, targetLang)
              }
              className="ab-btn-secondary inline-flex min-h-[30px] items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50"
            >
              {ttsControls.isSpeaking ? (
                <>
                  <Square className="h-3 w-3 text-[#245B85]" aria-hidden="true" />
                  <span>Stop Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3 w-3 text-[#0D6E6B]" aria-hidden="true" />
                  <span>Play Audio</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SplitScreenCommunication({
  request,
  role = 'patient',
  localParticipantName = '',
  webRtc = null,
  patientLanguage = 'en',
  onChangePatientLanguage = null,
  staffLanguage = 'en',
  onChangeStaffLanguage = null,
  patientSpeechControls = null,
  staffSpeechControls = null,
  patientLiveSpeech = null,
  patientLiveTranslation = null,
  staffLiveSpeech = null,
  staffLiveTranslation = null,
  ttsControls = null,
  isLoading = false,
  syncError = '',
  headerActions = null,
  leftFooter = null,
  liveTranslationFooter = null,
  emptyDescription = 'Join the video call or send a message to start communicating across both halves.',
}) {
  const requestLanguage = request?.language || patientLanguage || 'en';
  const isNonEnglish = requestLanguage !== 'en';

  const effectivePatientSpeech =
    role === 'patient' ? patientLiveSpeech : webRtc?.peerPatientSpeech || patientLiveSpeech;
  const effectivePatientTranslation =
    role === 'patient'
      ? patientLiveTranslation
      : webRtc?.peerPatientTranslation || patientLiveTranslation;

  const effectiveStaffSpeech =
    role === 'staff' ? staffLiveSpeech : webRtc?.peerStaffSpeech || staffLiveSpeech;
  const effectiveStaffTranslation =
    role === 'staff'
      ? staffLiveTranslation
      : webRtc?.peerStaffTranslation || staffLiveTranslation;

  const hasPatientLiveSpeech = Boolean(
    effectivePatientSpeech?.combinedText ||
      effectivePatientSpeech?.text ||
      effectivePatientSpeech?.finalText ||
      effectivePatientSpeech?.interimText
  );
  const hasStaffLiveSpeech = Boolean(
    effectiveStaffSpeech?.combinedText ||
      effectiveStaffSpeech?.text ||
      effectiveStaffSpeech?.finalText ||
      effectiveStaffSpeech?.interimText
  );

  const hasRequestTranslation =
    isNonEnglish &&
    request?.requestTranslationStatus !== 'unavailable' &&
    Boolean(request?.translatedForStaff);
  const isRequestTranslationUnavailable =
    isNonEnglish &&
    Boolean(request) &&
    (request?.requestTranslationStatus === 'unavailable' || !hasRequestTranslation);

  const hasStaffResponse = Boolean(request?.staffResponse);
  const hasTranslatedStaffResponse =
    isNonEnglish &&
    request?.staffResponseTranslationStatus !== 'unavailable' &&
    Boolean(request?.translatedStaffResponse);
  const isStaffResponseTranslationUnavailable =
    isNonEnglish &&
    hasStaffResponse &&
    (request?.staffResponseTranslationStatus === 'unavailable' ||
      !hasTranslatedStaffResponse);

  const hasClarification = Boolean(request?.clarificationNote);
  const hasClarificationTranslation =
    isNonEnglish &&
    request?.clarificationTranslationStatus !== 'unavailable' &&
    Boolean(request?.clarificationTranslatedForStaff);
  const isClarificationTranslationUnavailable =
    isNonEnglish &&
    hasClarification &&
    (request?.clarificationTranslationStatus === 'unavailable' ||
      !hasClarificationTranslation);

  const isPatientLocal = role === 'patient';
  const patientName = isPatientLocal
    ? localParticipantName || 'Patient'
    : webRtc?.remoteParticipant?.fullName || 'Patient';
  const staffName = !isPatientLocal
    ? localParticipantName || 'Hospital Staff'
    : webRtc?.remoteParticipant?.fullName || 'Hospital Staff';

  const displayedPatientLang = isPatientLocal
    ? patientLanguage
    : patientLanguage || webRtc?.remoteParticipant?.preferredLanguage || request?.language || 'en';
  const displayedStaffLang = !isPatientLocal
    ? staffLanguage
    : webRtc?.remoteParticipant?.preferredLanguage || staffLanguage;

  const patientVideoState = getSideVideoState({
    isLocalSide: isPatientLocal,
    isJoined: Boolean(webRtc?.isJoined),
    isJoining: Boolean(webRtc?.isJoining),
    callStatus: webRtc?.callStatus || 'idle',
    hasLocalVideo: Boolean(webRtc?.hasLocalVideo),
    isCameraOff: Boolean(webRtc?.isCameraOff),
    permissionError: webRtc?.permissionError || '',
    remoteParticipant: !isPatientLocal ? webRtc?.remoteParticipant : null,
    remoteStream: !isPatientLocal ? webRtc?.remoteStream : null,
    participantLabel: 'Patient',
  });

  const staffVideoState = getSideVideoState({
    isLocalSide: !isPatientLocal,
    isJoined: Boolean(webRtc?.isJoined),
    isJoining: Boolean(webRtc?.isJoining),
    callStatus: webRtc?.callStatus || 'idle',
    hasLocalVideo: Boolean(webRtc?.hasLocalVideo),
    isCameraOff: Boolean(webRtc?.isCameraOff),
    permissionError: webRtc?.permissionError || '',
    remoteParticipant: isPatientLocal ? webRtc?.remoteParticipant : null,
    remoteStream: isPatientLocal ? webRtc?.remoteStream : null,
    participantLabel: 'Staff',
  });

  const patientStream = isPatientLocal ? webRtc?.localStream : webRtc?.remoteStream;
  const staffStream = !isPatientLocal ? webRtc?.localStream : webRtc?.remoteStream;

  const canJoinVideo =
    Boolean(webRtc) && (role === 'patient' || Boolean(request?.id));

  const persistedStaffReplyPlaybackText = hasTranslatedStaffResponse
    ? request.translatedStaffResponse
    : request?.staffResponse || '';
  const persistedStaffReplyPlaybackLang = hasTranslatedStaffResponse
    ? requestLanguage
    : 'en';

  return (
    <section
      className="ab-card overflow-hidden rounded-lg"
      aria-label="Video-call split-screen patient and staff communication"
    >
      {/* Top Consultation & Call Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#284973] bg-[#142B4A] px-5 py-3.5 text-[#FFFFFF]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#1F426E] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#DDF3F0]">
              Two-Way Live Video &amp; Speech Split Screen
            </span>
            {request && (
              <span className="font-mono text-xs font-semibold text-[#9AB0C7]">
                {request.id} &middot; {request.createdAt}
              </span>
            )}
          </div>
          <h2 className="mt-1 text-base font-semibold text-[#FFFFFF]">
            {request ? request.category : 'Patient ↔ Staff Video & Two-Way Translation'}
          </h2>
        </div>

        {/* Camera / Mic / TTS / Join-Leave Call Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {request && <StatusBadge status={getCommunicationStatusBadge(request)} />}

          {ttsControls && (
            <>
              <button
                type="button"
                onClick={ttsControls.onToggleMute}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#3B5E8C] bg-[#1B365D] px-2.5 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#24497D]"
              >
                {ttsControls.isMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#F6AD55]" aria-hidden="true" />
                    <span>Audio Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#7DE2D8]" aria-hidden="true" />
                    <span>TTS Audio On</span>
                  </>
                )}
              </button>

              {ttsControls.isSpeaking && (
                <button
                  type="button"
                  onClick={ttsControls.onStop}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#E6CFA0] bg-[#FEF6E6] px-2.5 py-1.5 text-xs font-semibold text-[#8A5300]"
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  <span>Stop Audio</span>
                </button>
              )}
            </>
          )}

          {webRtc && (
            <>
              {!webRtc.isJoined ? (
                <button
                  type="button"
                  disabled={!canJoinVideo || webRtc.isJoining}
                  onClick={webRtc.joinCall}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#159A96] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#117E7B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Video className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{webRtc.isJoining ? 'Joining...' : 'Join Video Call'}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={!webRtc.hasLocalAudio}
                    onClick={webRtc.toggleMic}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#3B5E8C] bg-[#1B365D] px-2.5 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#24497D] disabled:opacity-50"
                  >
                    {webRtc.isMicMuted ? (
                      <>
                        <MicOff className="h-3.5 w-3.5 text-[#F6AD55]" aria-hidden="true" />
                        <span>Unmute Call</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5 text-[#7DE2D8]" aria-hidden="true" />
                        <span>Mute Call</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!webRtc.hasLocalVideo}
                    onClick={webRtc.toggleCamera}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#3B5E8C] bg-[#1B365D] px-2.5 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#24497D] disabled:opacity-50"
                  >
                    {webRtc.isCameraOff ? (
                      <>
                        <VideoOff className="h-3.5 w-3.5 text-[#F6AD55]" aria-hidden="true" />
                        <span>Camera On</span>
                      </>
                    ) : (
                      <>
                        <Video className="h-3.5 w-3.5 text-[#7DE2D8]" aria-hidden="true" />
                        <span>Camera Off</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={webRtc.leaveCall}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#B83227] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#9E2A22]"
                  >
                    <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Leave Call</span>
                  </button>
                </>
              )}
            </>
          )}

          {headerActions}
        </div>
      </div>

      {/* Explicit Permission / WebRTC Connection / TTS / Backend Sync Error Alerts */}
      {webRtc?.permissionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-b border-[#E6CFA0] bg-[#FEF6E6] px-5 py-2.5 text-xs font-semibold text-[#8A5300]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{webRtc.permissionError}</span>
        </div>
      )}

      {webRtc?.connectionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-b border-[#E8B8B4] bg-[#FDF0EF] px-5 py-2.5 text-xs font-semibold text-[#9E2A22]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{webRtc.connectionError}</span>
        </div>
      )}

      {ttsControls?.speechError && (
        <div
          role="status"
          className="flex items-start gap-2.5 border-b border-[#E6CFA0] bg-[#FEF6E6] px-5 py-2.5 text-xs font-semibold text-[#8A5300]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{ttsControls.speechError}</span>
        </div>
      )}

      {syncError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-b border-[#E8B8B4] bg-[#FDF0EF] px-5 py-2.5 text-xs font-semibold text-[#9E2A22]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{syncError}</span>
        </div>
      )}

      <div className="space-y-4 bg-[#F8FAFC] p-4 sm:p-5">
        {/* EQUAL TWO-HALF VIDEO CALL SPLIT SCREEN (Stacked vertically on mobile, 50/50 on desktop) */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT HALF — PATIENT */}
          <section
            aria-label="Patient Video and Speech Half"
            className="flex flex-col justify-between rounded-lg border border-[#C4D8EA] bg-[#FFFFFF] shadow-xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE7F2] bg-[#EFF5FA] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#245B85] text-[#FFFFFF]">
                    <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                      Patient &middot; {patientName}
                    </p>
                    <p className="text-[11px] font-medium text-[#516170]">
                      {patientVideoState.statusLabel}
                    </p>
                  </div>
                </div>

                <LanguageBadgeOrSelect
                  value={displayedPatientLang}
                  onChange={onChangePatientLanguage}
                  ariaLabel="Patient spoken language"
                  tone="navy"
                />
              </div>

              <div className="space-y-3 p-4">
                <VideoFeedBox
                  stream={patientStream}
                  muted={isPatientLocal}
                  isLive={patientVideoState.isLive}
                  statusTitle={patientVideoState.placeholderTitle}
                  statusDetail={patientVideoState.placeholderDetail}
                  label="Patient live camera feed"
                />

                {isPatientLocal && (
                  <SpeechCaptureBar
                    title="Patient Microphone"
                    controls={patientSpeechControls}
                    sendLabel="Send Message"
                    tone="navy"
                  />
                )}

                {hasPatientLiveSpeech && (
                  <LiveSpeechPanelCard
                    speakerLabel="Patient"
                    speechState={effectivePatientSpeech}
                    translationState={effectivePatientTranslation}
                    tone="navy"
                    canPlayTranslatedAudio={!isPatientLocal}
                    ttsControls={ttsControls}
                  />
                )}

                {request ? (
                  <>
                    <div className="border-l-4 border-[#245B85] bg-[#F3F6F8] py-2.5 pl-3.5 pr-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
                        Patient Saved Message ({requestLanguage.toUpperCase()})
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-relaxed text-[#172B3A]">
                        {request.originalMessage || request.message}
                      </p>
                    </div>

                    {isNonEnglish && (
                      hasRequestTranslation ? (
                        <div className="rounded-md border border-[#C4D8EA] bg-[#F3F8FC] px-3.5 py-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#245B85]">
                              Translated English Text
                            </p>
                            {!isPatientLocal && ttsControls && (
                              <button
                                type="button"
                                disabled={!ttsControls.isSupported || ttsControls.isMuted}
                                onClick={() =>
                                  ttsControls.isSpeaking
                                    ? ttsControls.onStop()
                                    : ttsControls.onPlayText(request.translatedForStaff, 'en')
                                }
                                className="ab-btn-secondary inline-flex min-h-[28px] items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold disabled:opacity-50"
                              >
                                <Volume2 className="h-3 w-3 text-[#245B85]" aria-hidden="true" />
                                <span>Play Audio</span>
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-sm font-medium text-[#172B3A]">
                            {request.translatedForStaff}
                          </p>
                        </div>
                      ) : isRequestTranslationUnavailable ? (
                        <div
                          role="status"
                          className="rounded-md border border-[#E6CFA0] bg-[#FEF6E6] px-3 py-2 text-xs font-semibold text-[#8A5300]"
                        >
                          English translation unavailable. Please use the original message or retry.
                        </div>
                      ) : null
                    )}
                  </>
                ) : (
                  <div className="rounded-md border border-[#E1E8ED] bg-[#F8FAFC] p-3 text-xs text-[#516170]">
                    No active patient message yet. Speak or type a message to send it to staff.
                  </div>
                )}
              </div>
            </div>

            {leftFooter && (
              <div className="border-t border-[#E1E8ED] bg-[#F8FAFC] px-4 py-3">
                {leftFooter}
              </div>
            )}
          </section>

          {/* RIGHT HALF — STAFF */}
          <section
            aria-label="Staff Video and Speech Half"
            className="flex flex-col justify-between rounded-lg border border-[#A8DFD8] bg-[#FFFFFF] shadow-xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CBECE8] bg-[#ECF8F6] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0D6E6B] text-[#FFFFFF]">
                    <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0D6E6B]">
                      Staff &middot; {staffName}
                    </p>
                    <p className="text-[11px] font-medium text-[#516170]">
                      {staffVideoState.statusLabel}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <LanguageBadgeOrSelect
                    value={displayedStaffLang}
                    onChange={!isPatientLocal ? onChangeStaffLanguage : null}
                    ariaLabel="Staff spoken language"
                    tone="teal"
                  />
                  {request && <StatusBadge status={request.status || 'pending'} />}
                  {request?.repeatRequested && (
                    <span className="rounded border border-[#A8DFD8] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#0D6E6B]">
                      Repeat Requested
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-3 p-4">
                <VideoFeedBox
                  stream={staffStream}
                  muted={!isPatientLocal}
                  isLive={staffVideoState.isLive}
                  statusTitle={staffVideoState.placeholderTitle}
                  statusDetail={staffVideoState.placeholderDetail}
                  label="Staff live camera feed"
                />

                {!isPatientLocal && (
                  <SpeechCaptureBar
                    title="Staff Microphone"
                    controls={staffSpeechControls}
                    sendLabel="Send Reply"
                    tone="teal"
                  />
                )}

                {hasStaffLiveSpeech && (
                  <LiveSpeechPanelCard
                    speakerLabel="Staff"
                    speechState={effectiveStaffSpeech}
                    translationState={effectiveStaffTranslation}
                    tone="teal"
                    canPlayTranslatedAudio={isPatientLocal}
                    ttsControls={ttsControls}
                  />
                )}

                {!request ? (
                  <div className="rounded-md border border-[#E1E8ED] bg-[#F8FAFC] p-3 text-xs text-[#516170]">
                    {emptyDescription}
                  </div>
                ) : !hasStaffResponse ? (
                  <div
                    role="status"
                    className="rounded-md border border-[#E6CFA0] bg-[#FEF6E6] p-3.5"
                  >
                    <p className="text-xs font-semibold text-[#8A5300]">
                      {role === 'patient'
                        ? 'Waiting for hospital staff response...'
                        : 'Pending saved staff reply for this request.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 rounded-md border border-[#A8DFD8] bg-[#DDF3F0] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#245B85]">
                          Staff Saved Response (EN)
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                          {request.staffResponse}
                        </p>
                      </div>
                      {isPatientLocal && ttsControls && persistedStaffReplyPlaybackText && (
                        <button
                          type="button"
                          disabled={!ttsControls.isSupported || ttsControls.isMuted}
                          onClick={() =>
                            ttsControls.isSpeaking
                              ? ttsControls.onStop()
                              : ttsControls.onPlayText(
                                  persistedStaffReplyPlaybackText,
                                  persistedStaffReplyPlaybackLang
                                )
                          }
                          className="ab-btn-secondary inline-flex min-h-[30px] items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50"
                        >
                          <Volume2 className="h-3 w-3 text-[#0D6E6B]" aria-hidden="true" />
                          <span>Play Audio</span>
                        </button>
                      )}
                    </div>

                    {isNonEnglish && (
                      hasTranslatedStaffResponse ? (
                        <div className="border-t border-[#BEE6E1] pt-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6B]">
                            Translated Response ({requestLanguage.toUpperCase()})
                          </p>
                          <p className="mt-0.5 text-base font-semibold text-[#172B3A]">
                            {request.translatedStaffResponse}
                          </p>
                        </div>
                      ) : isStaffResponseTranslationUnavailable ? (
                        <div
                          role="status"
                          className="rounded border border-[#E6CFA0] bg-[#FEF6E6] px-3 py-2 text-xs font-semibold text-[#8A5300]"
                        >
                          {role === 'patient'
                            ? 'Translation unavailable. Please read the original response.'
                            : `Visitor translation unavailable (${requestLanguage.toUpperCase()}). Original English response shown to visitor.`}
                        </div>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* LIVE TRANSLATION & UNDERSTANDING CONFIRMATION AREA BELOW BOTH VIDEO PANELS */}
        <section
          aria-label="Live Translation and Confirmation Area"
          className="rounded-lg border border-[#DCE7F2] bg-[#FFFFFF] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E1E8ED] pb-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                Two-Way Live Translation &amp; Confirmation Transcript
              </h3>
              <p className="mt-0.5 text-xs text-[#516170]">
                Independent Patient and Staff speech pipelines, bilingual translations, and confirmation controls.
              </p>
            </div>
            {request && (
              <ol className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <li className="inline-flex items-center gap-1 text-[#0D6E6B]">
                  <Send className="h-3 w-3" aria-hidden="true" />
                  <span>1. Sent</span>
                </li>
                <span className="text-[#637381]">/</span>
                <li
                  className={`inline-flex items-center gap-1 ${
                    hasStaffResponse ? 'text-[#0D6E6B]' : 'text-[#8A5300]'
                  }`}
                >
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>2. {hasStaffResponse ? 'Responded' : 'Waiting'}</span>
                </li>
                <span className="text-[#637381]">/</span>
                <li
                  className={`inline-flex items-center gap-1 ${
                    request.patientFeedback === 'understood'
                      ? 'text-[#0D6E6B]'
                      : request.patientFeedback === 'clarification_requested'
                        ? 'text-[#8A5300]'
                        : 'text-[#637381]'
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>
                    3.{' '}
                    {request.patientFeedback === 'understood'
                      ? 'Confirmed'
                      : request.patientFeedback === 'clarification_requested'
                        ? 'Clarification'
                        : 'Pending Confirmation'}
                  </span>
                </li>
              </ol>
            )}
          </div>

          {(hasPatientLiveSpeech || hasStaffLiveSpeech) && (
            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {hasPatientLiveSpeech && (
                <LiveSpeechPanelCard
                  speakerLabel="Patient"
                  speechState={effectivePatientSpeech}
                  translationState={effectivePatientTranslation}
                  tone="navy"
                  canPlayTranslatedAudio={!isPatientLocal}
                  ttsControls={ttsControls}
                />
              )}
              {hasStaffLiveSpeech && (
                <LiveSpeechPanelCard
                  speakerLabel="Staff"
                  speechState={effectiveStaffSpeech}
                  translationState={effectiveStaffTranslation}
                  tone="teal"
                  canPlayTranslatedAudio={isPatientLocal}
                  ttsControls={ttsControls}
                />
              )}
            </div>
          )}

          {isLoading && !request ? (
            <div
              className="flex items-center justify-center gap-2.5 py-6 text-sm text-[#516170]"
              role="status"
            >
              <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
              <span>Loading authenticated communication history...</span>
            </div>
          ) : !request ? (
            <p className="py-4 text-xs text-[#516170]">{emptyDescription}</p>
          ) : (
            <div className="mt-4 space-y-4">
              {Array.isArray(request.selectedPictograms) && request.selectedPictograms.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {request.selectedPictograms.map((pic) => {
                    const optionDef = COMMUNICATION_OPTIONS.find((opt) => opt.id === pic.id);
                    const localizedPicLabel =
                      (isNonEnglish && optionDef?.translations?.[requestLanguage]) || pic.label;
                    return (
                      <div
                        key={pic.id}
                        className="inline-flex items-center gap-2 rounded-md border border-[#DCE7F2] bg-[#F8FBFE] px-2.5 py-1.5"
                      >
                        <CommunicationPictogram id={pic.id} className="h-6 w-6" />
                        <span className="text-xs font-semibold text-[#172B3A]">
                          {localizedPicLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {request.simplifiedExplanation && (
                <div className="rounded-md border border-[#A8DFD8] bg-[#ECF8F6] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0D6E6B]">
                      <Sparkles className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                      <span>Simplified Plain-Language Explanation</span>
                    </span>
                    <span className="text-[11px] font-medium text-[#637381]">
                      {request.explanationSource === 'backend-ai' ? 'AI Service' : 'Local fallback'}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#172B3A]">
                    {request.simplifiedExplanation}
                  </p>
                </div>
              )}

              {hasClarification && (
                <div className="rounded-md border border-[#E6CFA0] bg-[#FEF6E6] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A5300]">
                    Patient Clarification Requested ({requestLanguage.toUpperCase()})
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#172B3A]">
                    {request.clarificationNote}
                  </p>
                  {isNonEnglish && (
                    hasClarificationTranslation ? (
                      <p className="mt-1 text-xs text-[#516170]">
                        <span className="font-semibold text-[#245B85]">English Translation:</span>{' '}
                        {request.clarificationTranslatedForStaff}
                      </p>
                    ) : isClarificationTranslationUnavailable ? (
                      <p role="status" className="mt-1.5 text-xs font-semibold text-[#8A5300]">
                        English translation unavailable. Please use the original clarification or retry.
                      </p>
                    ) : null
                  )}
                </div>
              )}

              {role === 'staff' && request.repeatRequested && (
                <div
                  role="status"
                  className="rounded-md border border-[#A8DFD8] bg-[#DDF3F0]/60 p-3 text-xs font-semibold text-[#0D6E6B]"
                >
                  Visitor Action: Repeat Requested — {request.confirmationMessage}
                </div>
              )}

              {role === 'staff' &&
                request.patientFeedback === 'understood' &&
                request.confirmationMessage && (
                  <div
                    role="status"
                    className="rounded-md border border-[#A8DFD8] bg-[#ECF8F6] p-3 text-xs font-semibold text-[#0D6E6B]"
                  >
                    Visitor Confirmed Understanding: {request.confirmationMessage}
                  </div>
                )}

              {liveTranslationFooter && (
                <div className="border-t border-[#E1E8ED] pt-4">{liveTranslationFooter}</div>
              )}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
