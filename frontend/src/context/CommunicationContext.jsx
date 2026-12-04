import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { buildPlainLanguageFallback } from '../data/quickResponses';
import * as communicationApi from '../services/communicationApi';
import { useAuth } from './AuthContext';

const CommunicationContext = createContext(null);

const CHANNEL_NAME = 'accessibility-bridge-session-sync';

export function CommunicationProvider({ children }) {
  const { accessToken, isAuthenticated, loading: authLoading, user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [activePatientRequestId, setActivePatientRequestId] = useState(null);
  const [backendConnected, setBackendConnected] = useState(false);

  const channelRef = useRef(null);
  const requestsRef = useRef(requests);
  const clearedByUserRef = useRef(false);

  useEffect(() => {
    requestsRef.current = requests;
  }, [requests]);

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
        return prev.map((item) => (item.id === newRequest.id ? newRequest : item));
      }
      return [newRequest, ...prev];
    });
  }, []);

  const applyRequestPatch = useCallback((requestId, updater) => {
    setRequests((prev) =>
      prev.map((item) => (item.id !== requestId ? item : updater(item)))
    );
  }, []);

  const syncRequestsFromBackend = useCallback(async () => {
    if (authLoading || !isAuthenticated || !accessToken) {
      return null;
    }

    try {
      const data = await communicationApi.fetchRequests({}, accessToken);
      if (Array.isArray(data?.requests)) {
        setRequests(data.requests);
        setBackendConnected(true);
        return data.requests;
      }
    } catch (err) {
      if (err?.isNetworkError) {
        setBackendConnected(false);
      }
    }
    return null;
  }, [accessToken, authLoading, isAuthenticated]);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!isAuthenticated || !accessToken || !user) {
      setRequests([]);
      setActivePatientRequestId(null);
      setBackendConnected(false);
      return undefined;
    }

    let active = true;

    const loadAuthenticatedRequests = async () => {
      try {
        const data = await communicationApi.fetchRequests({}, accessToken);
        if (active && Array.isArray(data?.requests)) {
          setRequests(data.requests);
          setBackendConnected(true);
          if (
            user.role === 'patient' &&
            !clearedByUserRef.current &&
            data.requests.length > 0
          ) {
            setActivePatientRequestId((prev) => prev || data.requests[0].id);
          }
        }
      } catch {
        if (active) {
          setBackendConnected(false);
        }
      }
    };

    loadAuthenticatedRequests();

    const handleWindowFocus = () => {
      syncRequestsFromBackend();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleWindowFocus);
    }

    return () => {
      active = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleWindowFocus);
      }
    };
  }, [accessToken, authLoading, isAuthenticated, syncRequestsFromBackend, user]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.BroadcastChannel === 'undefined') {
      return undefined;
    }

    const channel = new window.BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;

    channel.onmessage = (event) => {
      if (!isAuthenticated || !user) return;
      const { type, payload } = event.data || {};
      if (!type || !payload) return;

      if (type === 'REQUEST_CREATED') {
        if (user.role === 'staff' || payload.patientId === user.id) {
          applyNewRequest(payload);
        }
      } else if (type === 'REQUEST_UPDATED') {
        if (user.role === 'staff' || payload.patientId === user.id) {
          applyRequestPatch(payload.id, () => payload);
        }
      } else if (type === 'SESSION_RESET') {
        syncRequestsFromBackend();
        setActivePatientRequestId(null);
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [applyNewRequest, applyRequestPatch, isAuthenticated, syncRequestsFromBackend, user]);

  const sendPatientRequest = useCallback(
    async ({ selectedPictograms = [], customMessage = '', language = 'en' }) => {
      const trimmedCustom = customMessage.trim();
      const pictogramLabels = selectedPictograms.map((item) => item.label);
      const combinedParts = [...pictogramLabels];
      if (trimmedCustom) {
        combinedParts.push(trimmedCustom);
      }

      if (combinedParts.length === 0) {
        return null;
      }

      if (!accessToken) {
        throw new Error('Authentication required. Please sign in with Google.');
      }

      const safeLanguage = communicationApi.normalizeCommunicationLanguage(language);
      const created = await communicationApi.createRequest(
        {
          selectedPictograms,
          customMessage: trimmedCustom,
          language: safeLanguage,
        },
        accessToken
      );

      clearedByUserRef.current = false;
      setBackendConnected(true);
      applyNewRequest(created);
      setActivePatientRequestId(created.id);
      broadcastEvent('REQUEST_CREATED', created);
      return created;
    },
    [accessToken, applyNewRequest, broadcastEvent]
  );

  const sendStaffResponse = useCallback(
    async (requestId, responseText) => {
      const trimmed = responseText.trim();
      if (!trimmed) return null;
      if (!accessToken) {
        throw new Error('Authentication required. Please sign in with Google.');
      }

      const updated = await communicationApi.respondToRequest(
        requestId,
        trimmed,
        accessToken
      );
      setBackendConnected(true);
      applyRequestPatch(requestId, () => updated);
      broadcastEvent('REQUEST_UPDATED', updated);
      return updated;
    },
    [accessToken, applyRequestPatch, broadcastEvent]
  );

  const confirmPatientUnderstanding = useCallback(
    async (requestId) => {
      if (!accessToken) {
        throw new Error('Authentication required. Please sign in with Google.');
      }

      const updated = await communicationApi.confirmRequestUnderstanding(
        requestId,
        accessToken
      );
      setBackendConnected(true);
      applyRequestPatch(requestId, () => updated);
      broadcastEvent('REQUEST_UPDATED', updated);
      return updated;
    },
    [accessToken, applyRequestPatch, broadcastEvent]
  );

  const requestPlainLanguage = useCallback(
    async (requestId) => {
      const target = requestsRef.current.find((item) => item.id === requestId);
      if (!target || !target.staffResponse) return null;
      if (!accessToken) {
        throw new Error('Authentication required. Please sign in with Google.');
      }

      try {
        const payload = await communicationApi.simplifyRequestResponse(
          requestId,
          accessToken
        );
        setBackendConnected(true);
        const updatedFromBackend = payload?.data?.request || {
          ...target,
          simplifiedExplanation: payload.simplifiedText,
          explanationSource: payload.source || 'backend-ai',
        };
        applyRequestPatch(requestId, () => updatedFromBackend);
        broadcastEvent('REQUEST_UPDATED', updatedFromBackend);
        return updatedFromBackend;
      } catch (err) {
        // Never hide missing Groq API key or backend configuration errors behind fake AI responses
        if (!err?.isNetworkError) {
          throw err;
        }
        setBackendConnected(false);
      }

      const fallbackUpdated = {
        ...target,
        simplifiedExplanation: buildPlainLanguageFallback(target.staffResponse),
        explanationSource: 'local-fallback',
      };

      applyRequestPatch(requestId, () => fallbackUpdated);
      broadcastEvent('REQUEST_UPDATED', fallbackUpdated);
      return fallbackUpdated;
    },
    [accessToken, applyRequestPatch, broadcastEvent]
  );

  const submitPatientClarification = useCallback(
    async (requestId, correctionText) => {
      const trimmed = correctionText.trim();
      if (!trimmed) return null;
      if (!accessToken) {
        throw new Error('Authentication required. Please sign in with Google.');
      }

      const updated = await communicationApi.clarifyRequest(
        requestId,
        trimmed,
        accessToken
      );
      setBackendConnected(true);
      applyRequestPatch(requestId, () => updated);
      broadcastEvent('REQUEST_UPDATED', updated);
      return updated;
    },
    [accessToken, applyRequestPatch, broadcastEvent]
  );

  const clearActivePatientRequest = useCallback(() => {
    clearedByUserRef.current = true;
    setActivePatientRequestId(null);
  }, []);

  const resetDemoSession = useCallback(async () => {
    if (!accessToken) return;
    const data = await communicationApi.resetDemoSessionRequests(accessToken);
    if (Array.isArray(data?.requests)) {
      setRequests(data.requests);
      setActivePatientRequestId(null);
      setBackendConnected(true);
      broadcastEvent('SESSION_RESET', { requests: data.requests });
    }
  }, [accessToken, broadcastEvent]);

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
