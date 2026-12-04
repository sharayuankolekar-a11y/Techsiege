import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_DEMO_REQUESTS,
  buildConfirmationMessage,
  buildPlainLanguageFallback,
} from '../data/quickResponses';

const CommunicationContext = createContext(null);

const CHANNEL_NAME = 'accessibility-bridge-session-sync';

function formatCurrentTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function inferCategory(selectedPictograms, customMessage) {
  if (selectedPictograms.some((item) => item.id === 'in-pain')) {
    return 'Urgent Medical';
  }
  if (selectedPictograms.some((item) => item.id === 'need-register')) {
    return 'Registration';
  }
  if (selectedPictograms.some((item) => item.id === 'need-interpreter')) {
    return 'Language Support';
  }
  if (selectedPictograms.some((item) => item.id === 'show-where-to-go')) {
    return 'Wayfinding';
  }
  if (selectedPictograms.length > 0) {
    return selectedPictograms[0].category || 'General Assistance';
  }
  if (customMessage.toLowerCase().includes('register')) {
    return 'Registration';
  }
  return 'General Assistance';
}

export function CommunicationProvider({ children }) {
  const [requests, setRequests] = useState(INITIAL_DEMO_REQUESTS);
  const [activePatientRequestId, setActivePatientRequestId] = useState(null);
  const [backendConnected] = useState(false);

  const channelRef = useRef(null);
  const nextCounterRef = useRef(1043);

  const broadcastEvent = useCallback((type, payload) => {
    if (channelRef.current) {
      try {
        channelRef.current.postMessage({ type, payload });
      } catch {
        // Ignore cross-tab channel errors if unsupported
      }
    }
  }, []);

  const applyNewRequest = useCallback((newRequest) => {
    setRequests((prev) => {
      if (prev.some((item) => item.id === newRequest.id)) {
        return prev;
      }
      return [newRequest, ...prev];
    });
  }, []);

  const applyRequestPatch = useCallback((requestId, updater) => {
    setRequests((prev) =>
      prev.map((item) => (item.id === requestId ? updater(item) : item))
    );
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.BroadcastChannel === 'undefined') {
      return undefined;
    }

    const channel = new window.BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;

    channel.onmessage = (event) => {
      const { type, payload } = event.data || {};
      if (!type || !payload) return;

      if (type === 'REQUEST_CREATED') {
        applyNewRequest(payload);
      } else if (type === 'REQUEST_UPDATED') {
        applyRequestPatch(payload.id, () => payload);
      } else if (type === 'SESSION_RESET') {
        setRequests(INITIAL_DEMO_REQUESTS);
        setActivePatientRequestId(null);
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [applyNewRequest, applyRequestPatch]);

  const sendPatientRequest = useCallback(
    ({ selectedPictograms = [], customMessage = '', message = '', language = 'en', mode = '', serviceRequest = '', voiceRecording = '' }) => {
      const trimmedCustom = customMessage.trim();
      const pictogramLabels = selectedPictograms.map((item) => item.label);
      const combinedParts = [...pictogramLabels];
      if (trimmedCustom) {
        combinedParts.push(trimmedCustom);
      }

      const requestMessage = message.trim() || combinedParts.join(' ');
      if (!requestMessage && !voiceRecording) {
        return null;
      }

      const id = `REQ-${nextCounterRef.current}`;
      nextCounterRef.current += 1;

      const newRequest = {
        id,
        message: requestMessage,
        voiceRecording,
        customMessage: trimmedCustom,
        selectedPictograms: selectedPictograms.map((item) => ({
          id: item.id,
          label: item.label,
          category: item.category,
        })),
        category: inferCategory(selectedPictograms, trimmedCustom),
        language,
        mode,
        serviceRequest,
        createdAt: formatCurrentTime(),
        status: 'pending',
        deliveryStage: 'waiting',
        staffResponse: '',
        respondedAt: null,
        patientFeedback: null,
        confirmationMessage: '',
        simplifiedExplanation: '',
        explanationSource: '',
        clarificationNote: '',
        isDemoSample: false,
      };

      applyNewRequest(newRequest);
      setActivePatientRequestId(newRequest.id);
      broadcastEvent('REQUEST_CREATED', newRequest);

      return newRequest;
    },
    [applyNewRequest, broadcastEvent]
  );

  const sendStaffResponse = useCallback(
    (requestId, responseText, staffInstructions = {}) => {
      const trimmed = responseText.trim();
      if (!trimmed) return null;

      let updatedRequest = null;

      setRequests((prev) =>
        prev.map((item) => {
          if (item.id !== requestId) return item;
          updatedRequest = {
            ...item,
            status: 'responded',
            deliveryStage: 'received',
            staffResponse: trimmed,
            staffInstructions,
            respondedAt: formatCurrentTime(),
            patientFeedback: null,
            confirmationMessage: '',
            simplifiedExplanation: '',
            explanationSource: '',
          };
          return updatedRequest;
        })
      );

      if (updatedRequest) {
        broadcastEvent('REQUEST_UPDATED', updatedRequest);
      }
      return updatedRequest;
    },
    [broadcastEvent]
  );

  const confirmPatientUnderstanding = useCallback(
    (requestId) => {
      let updatedRequest = null;

      setRequests((prev) =>
        prev.map((item) => {
          if (item.id !== requestId) return item;
          updatedRequest = {
            ...item,
            patientFeedback: 'understood',
            confirmationMessage: buildConfirmationMessage(item.staffResponse),
          };
          return updatedRequest;
        })
      );

      if (updatedRequest) {
        broadcastEvent('REQUEST_UPDATED', updatedRequest);
      }
      return updatedRequest;
    },
    [broadcastEvent]
  );

  const requestPlainLanguage = useCallback(
    async (requestId) => {
      const target = requests.find((item) => item.id === requestId);
      if (!target || !target.staffResponse) return null;

      const aiEndpoint = import.meta.env.VITE_SIMPLIFY_API_URL;
      let explanation = '';
      let source = 'local-fallback';

      if (aiEndpoint) {
        try {
          const res = await fetch(aiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: target.staffResponse }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data?.simplifiedText) {
              explanation = data.simplifiedText;
              source = 'backend-ai';
            }
          }
        } catch {
          // Fall back cleanly to local plain-language formatter
        }
      }

      if (!explanation) {
        explanation = buildPlainLanguageFallback(target.staffResponse);
        source = 'local-fallback';
      }

      let updatedRequest = null;
      setRequests((prev) =>
        prev.map((item) => {
          if (item.id !== requestId) return item;
          updatedRequest = {
            ...item,
            simplifiedExplanation: explanation,
            explanationSource: source,
          };
          return updatedRequest;
        })
      );

      if (updatedRequest) {
        broadcastEvent('REQUEST_UPDATED', updatedRequest);
      }

      return updatedRequest;
    },
    [broadcastEvent, requests]
  );

  const submitPatientClarification = useCallback(
    (requestId, correctionText) => {
      const trimmed = correctionText.trim();
      if (!trimmed) return null;

      let updatedRequest = null;

      setRequests((prev) =>
        prev.map((item) => {
          if (item.id !== requestId) return item;
          updatedRequest = {
            ...item,
            message: `${item.message} — Clarification: ${trimmed}`,
            clarificationNote: trimmed,
            status: 'pending',
            deliveryStage: 'waiting',
            patientFeedback: 'clarification_requested',
            confirmationMessage: '',
          };
          return updatedRequest;
        })
      );

      if (updatedRequest) {
        broadcastEvent('REQUEST_UPDATED', updatedRequest);
      }
      return updatedRequest;
    },
    [broadcastEvent]
  );

  const clearActivePatientRequest = useCallback(() => {
    setActivePatientRequestId(null);
  }, []);

  const resetDemoSession = useCallback(() => {
    setRequests(INITIAL_DEMO_REQUESTS);
    setActivePatientRequestId(null);
    nextCounterRef.current = 1043;
    broadcastEvent('SESSION_RESET', {});
  }, [broadcastEvent]);

  const activePatientRequest = useMemo(
    () => requests.find((item) => item.id === activePatientRequestId) || null,
    [requests, activePatientRequestId]
  );

  const stats = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status === 'pending').length;
    const responded = requests.filter((r) => r.status === 'responded').length;
    return { total, pending, responded };
  }, [requests]);

  const value = useMemo(
    () => ({
      requests,
      activePatientRequest,
      activePatientRequestId,
      setActivePatientRequestId,
      clearActivePatientRequest,
      stats,
      backendConnected,
      sendPatientRequest,
      sendStaffResponse,
      confirmPatientUnderstanding,
      requestPlainLanguage,
      submitPatientClarification,
      resetDemoSession,
    }),
    [
      requests,
      activePatientRequest,
      activePatientRequestId,
      clearActivePatientRequest,
      stats,
      backendConnected,
      sendPatientRequest,
      sendStaffResponse,
      confirmPatientUnderstanding,
      requestPlainLanguage,
      submitPatientClarification,
      resetDemoSession,
    ]
  );

  return (
    <CommunicationContext.Provider value={value}>
      {children}
    </CommunicationContext.Provider>
  );
}

export function useCommunication() {
  const context = useContext(CommunicationContext);
  if (!context) {
    throw new Error('useCommunication must be used within a CommunicationProvider');
  }
  return context;
}
