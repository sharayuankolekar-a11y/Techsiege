import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { resolveApiBaseUrl } from '../lib/supabaseClient';

const API_BASE_URL = resolveApiBaseUrl();

const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function formatMediaError(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera or microphone permission was denied. Allow access in browser settings to stream live video, or continue using text communication.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera or microphone was detected on this device. Text communication remains active.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Camera is currently in use by another browser window or app. Close the other camera stream or continue with text and audio.';
  }
  return err?.message || 'Unable to access camera or microphone. Text communication remains active.';
}

export function useWebRtcCall({
  accessToken,
  role,
  requestId = null,
  preferredLanguage = 'en',
}) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isJoined, setIsJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [callStatus, setCallStatus] = useState('idle');
  const [iceState, setIceState] = useState('new');
  const [permissionError, setPermissionError] = useState('');
  const [connectionError, setConnectionError] = useState('');
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [remoteParticipant, setRemoteParticipant] = useState(null);
  const [peerPatientSpeech, setPeerPatientSpeech] = useState(null);
  const [peerPatientTranslation, setPeerPatientTranslation] = useState(null);
  const [peerStaffSpeech, setPeerStaffSpeech] = useState(null);
  const [peerStaffTranslation, setPeerStaffTranslation] = useState(null);

  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const mediaPromiseRef = useRef(null);
  const accessTokenRef = useRef(accessToken);
  const remoteSocketIdRef = useRef(null);
  const offerSentToRef = useRef(null);
  const pendingIceRef = useRef([]);
  const isJoinedRef = useRef(false);
  const activeRequestIdRef = useRef(requestId);
  const roleRef = useRef(role);
  const preferredLanguageRef = useRef(preferredLanguage);
  const permissionErrorRef = useRef('');

  useEffect(() => {
    accessTokenRef.current = accessToken;
    if (socketRef.current) {
      socketRef.current.auth = { token: accessToken };
    }
  }, [accessToken]);

  useEffect(() => {
    activeRequestIdRef.current = requestId;
  }, [requestId]);

  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  useEffect(() => {
    preferredLanguageRef.current = preferredLanguage;
  }, [preferredLanguage]);

  useEffect(() => {
    permissionErrorRef.current = permissionError;
  }, [permissionError]);

  const buildMediaStatePayload = useCallback(() => {
    const stream = localStreamRef.current;
    const audioTrack = stream?.getAudioTracks?.()[0];
    const videoTrack = stream?.getVideoTracks?.()[0];
    return {
      inCall: Boolean(isJoinedRef.current),
      audioEnabled: Boolean(
        isJoinedRef.current && audioTrack && audioTrack.enabled && audioTrack.readyState === 'live'
      ),
      videoEnabled: Boolean(
        isJoinedRef.current && videoTrack && videoTrack.enabled && videoTrack.readyState === 'live'
      ),
      cameraError: permissionErrorRef.current || '',
    };
  }, []);

  const stopLocalMedia = useCallback(() => {
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors during cleanup
        }
      }
      localStreamRef.current = null;
    }
    setLocalStream(null);
    setIsMicMuted(false);
    setIsCameraOff(false);
  }, []);

  const closePeerConnection = useCallback(() => {
    if (pcRef.current) {
      try {
        pcRef.current.onicecandidate = null;
        pcRef.current.ontrack = null;
        pcRef.current.oniceconnectionstatechange = null;
        pcRef.current.onconnectionstatechange = null;
        pcRef.current.close();
      } catch {
        // Ignore close errors
      }
      pcRef.current = null;
    }
    remoteStreamRef.current = null;
    pendingIceRef.current = [];
    offerSentToRef.current = null;
    setRemoteStream(null);
    setIceState('new');
  }, []);

  const flushPendingIceCandidates = useCallback(async (pc) => {
    if (!pc?.remoteDescription || pendingIceRef.current.length === 0) return;
    const queued = [...pendingIceRef.current];
    pendingIceRef.current = [];
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // Ignore stale ICE candidates
      }
    }
  }, []);

  const createPeerConnection = useCallback(
    (targetSocketId) => {
      closePeerConnection();
      remoteSocketIdRef.current = targetSocketId;

      if (typeof window === 'undefined' || typeof window.RTCPeerConnection !== 'function') {
        setConnectionError('WebRTC is not supported in this browser. Text communication remains active.');
        setCallStatus('error');
        return null;
      }

      const pc = new window.RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;

      const inboundStream = new MediaStream();
      remoteStreamRef.current = inboundStream;

      const stream = localStreamRef.current;
      const liveAudioTracks = stream
        ? stream.getAudioTracks().filter((t) => t.readyState === 'live')
        : [];
      const liveVideoTracks = stream
        ? stream.getVideoTracks().filter((t) => t.readyState === 'live')
        : [];

      if (stream) {
        for (const track of [...liveAudioTracks, ...liveVideoTracks]) {
          pc.addTrack(track, stream);
        }
      }
      if (liveAudioTracks.length === 0) {
        pc.addTransceiver('audio', { direction: 'recvonly' });
      }
      if (liveVideoTracks.length === 0) {
        pc.addTransceiver('video', { direction: 'recvonly' });
      }

      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current && remoteSocketIdRef.current) {
          socketRef.current.emit('webrtc:ice-candidate', {
            targetSocketId: remoteSocketIdRef.current,
            candidate: event.candidate.toJSON ? event.candidate.toJSON() : event.candidate,
          });
        }
      };

      const syncRemoteStream = () => {
        if (pcRef.current !== pc || !remoteStreamRef.current) return;
        const tracks = remoteStreamRef.current
          .getTracks()
          .filter((t) => t.readyState !== 'ended');
        setRemoteStream(tracks.length > 0 ? new MediaStream(tracks) : null);
      };

      pc.ontrack = (event) => {
        const targetStream = remoteStreamRef.current;
        if (!targetStream) return;

        const incomingTracks =
          event.streams && event.streams[0]
            ? event.streams[0].getTracks()
            : event.track
              ? [event.track]
              : [];

        for (const incoming of incomingTracks) {
          if (!incoming || incoming.readyState === 'ended') continue;
          const existingSameId = targetStream.getTracks().find((t) => t.id === incoming.id);
          if (!existingSameId) {
            for (const stale of targetStream.getTracks()) {
              if (stale.kind === incoming.kind && stale.readyState === 'ended') {
                targetStream.removeTrack(stale);
              }
            }
            targetStream.addTrack(incoming);
          }

          incoming.onunmute = syncRemoteStream;
          incoming.onended = () => {
            if (remoteStreamRef.current) {
              remoteStreamRef.current.removeTrack(incoming);
            }
            syncRemoteStream();
          };
        }

        syncRemoteStream();
      };

      const updateIceStatus = () => {
        const state = pc.iceConnectionState;
        setIceState(state);
        if (state === 'connected' || state === 'completed') {
          setCallStatus('connected');
          setConnectionError('');
        } else if (state === 'checking') {
          setCallStatus('connecting');
        } else if (state === 'failed') {
          setCallStatus('error');
          setConnectionError(
            'Peer-to-peer video connection failed (strict firewall or missing TURN server). Text communication continues working.'
          );
        } else if (state === 'disconnected' && isJoinedRef.current) {
          setCallStatus('waiting-for-peer');
        }
      };

      pc.oniceconnectionstatechange = updateIceStatus;
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setCallStatus('connected');
          setConnectionError('');
        } else if (pc.connectionState === 'failed') {
          setCallStatus('error');
          setConnectionError(
            'Video connection failed (network may require a TURN relay). Text communication continues working.'
          );
        }
      };

      return pc;
    },
    [closePeerConnection]
  );

  const initiateOffer = useCallback(
    async (targetSocketId, force = false) => {
      if (!socketRef.current || !targetSocketId || !isJoinedRef.current) return;
      if (
        !force &&
        offerSentToRef.current === targetSocketId &&
        pcRef.current &&
        pcRef.current.signalingState !== 'closed'
      ) {
        return;
      }

      const pc = createPeerConnection(targetSocketId);
      if (!pc) return;

      offerSentToRef.current = targetSocketId;
      setCallStatus('connecting');

      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socketRef.current.emit('webrtc:offer', {
          targetSocketId,
          sdp: pc.localDescription,
        });
      } catch (err) {
        offerSentToRef.current = null;
        setConnectionError(err?.message || 'Unable to start WebRTC video offer.');
        setCallStatus('error');
      }
    },
    [createPeerConnection]
  );

  const handleParticipantsUpdate = useCallback(
    (participants = [], forceRenegotiate = false) => {
      const peer = participants.find((p) => p.role !== roleRef.current) || null;
      setRemoteParticipant(peer);

      const peerJoinedVideo = Boolean(peer && peer.mediaState?.inCall);

      if (!isJoinedRef.current) {
        closePeerConnection();
        setCallStatus('idle');
        return;
      }

      if (!peer || !peerJoinedVideo) {
        remoteSocketIdRef.current = null;
        closePeerConnection();
        setCallStatus('waiting-for-peer');
        return;
      }

      if (roleRef.current === 'patient') {
        initiateOffer(peer.socketId, forceRenegotiate);
      } else if (pcRef.current && remoteSocketIdRef.current === peer.socketId) {
        if (
          pcRef.current.iceConnectionState === 'connected' ||
          pcRef.current.iceConnectionState === 'completed'
        ) {
          setCallStatus('connected');
        } else {
          setCallStatus('connecting');
        }
      } else {
        setCallStatus('connecting');
      }
    },
    [closePeerConnection, initiateOffer]
  );

  const hasAccessToken = Boolean(accessToken);

  // Maintain an authenticated Socket.IO room session whenever logged in for instant speech/translation & call readiness
  useEffect(() => {
    if (!hasAccessToken || !accessTokenRef.current || (role === 'staff' && !requestId)) {
      if (socketRef.current) {
        try {
          socketRef.current.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        socketRef.current = null;
      }
      setSocketConnected(false);
      setRemoteParticipant(null);
      return undefined;
    }

    const socket = io(API_BASE_URL, {
      auth: { token: accessTokenRef.current },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    const joinActiveRoom = (forceOffer = false) => {
      const reqId = activeRequestIdRef.current;
      if (roleRef.current === 'staff' && !reqId) return;

      socket.emit(
        'call:join',
        {
          requestId: reqId || undefined,
          language: preferredLanguageRef.current,
          mediaState: buildMediaStatePayload(),
        },
        (ack) => {
          if (!ack?.ok) {
            if (isJoinedRef.current) {
              setConnectionError(ack?.error || 'Unable to join authenticated call room.');
              setCallStatus('error');
            }
            return;
          }
          setConnectionError('');
          handleParticipantsUpdate(ack.participants || [], forceOffer);
        }
      );
    };

    socket.on('connect', () => {
      setSocketConnected(true);
      setConnectionError('');
      joinActiveRoom(isJoinedRef.current);
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
      closePeerConnection();
      if (isJoinedRef.current) {
        setCallStatus('waiting-for-peer');
      }
    });

    socket.on('connect_error', (err) => {
      setSocketConnected(false);
      if (isJoinedRef.current) {
        setConnectionError(
          err?.message || 'Unable to connect to authenticated signaling server.'
        );
        setCallStatus('error');
      }
    });

    socket.on('call:participants', (payload) => {
      handleParticipantsUpdate(payload?.participants || [], false);
    });

    socket.on('call:peer-joined', (payload) => {
      offerSentToRef.current = null;
      handleParticipantsUpdate(payload?.participants || [], true);
    });

    socket.on('call:peer-left', (payload) => {
      offerSentToRef.current = null;
      handleParticipantsUpdate(payload?.participants || [], false);
    });

    socket.on('webrtc:offer', async ({ fromSocketId, sdp }) => {
      if (!fromSocketId || !sdp || !isJoinedRef.current) return;
      if (mediaPromiseRef.current) {
        try {
          await mediaPromiseRef.current;
        } catch {
          // Proceed cleanly with whatever local media is available
        }
      }
      if (!isJoinedRef.current) return;
      const pc = createPeerConnection(fromSocketId);
      if (!pc) return;

      setCallStatus('connecting');
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        await flushPendingIceCandidates(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', {
          targetSocketId: fromSocketId,
          sdp: pc.localDescription,
        });
      } catch (err) {
        setConnectionError(err?.message || 'Failed to accept WebRTC video offer.');
        setCallStatus('error');
      }
    });

    socket.on('webrtc:answer', async ({ sdp }) => {
      if (!isJoinedRef.current) return;
      const pc = pcRef.current;
      if (!pc || !sdp) return;
      try {
        if (pc.signalingState === 'have-local-offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
          await flushPendingIceCandidates(pc);
        }
      } catch (err) {
        setConnectionError(err?.message || 'Failed to complete WebRTC connection.');
        setCallStatus('error');
      }
    });

    socket.on('webrtc:ice-candidate', async ({ candidate }) => {
      if (!isJoinedRef.current) return;
      const pc = pcRef.current;
      if (!pc || !candidate) return;
      if (pc.remoteDescription) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch {
          // Ignore invalid or duplicate ICE candidates
        }
      } else {
        pendingIceRef.current.push(candidate);
      }
    });

    socket.on('live:speech-state', (payload) => {
      if (!payload) return;
      if (payload.fromRole === 'patient') {
        setPeerPatientSpeech(payload);
      } else if (payload.fromRole === 'staff') {
        setPeerStaffSpeech(payload);
      }
    });

    socket.on('live:translation-update', (payload) => {
      if (!payload) return;
      if (payload.fromRole === 'patient') {
        setPeerPatientTranslation(payload);
      } else if (payload.fromRole === 'staff') {
        setPeerStaffTranslation(payload);
      }
    });

    return () => {
      try {
        socket.emit('call:leave');
        socket.disconnect();
      } catch {
        // Ignore cleanup errors
      }
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      setSocketConnected(false);
    };
  }, [
    hasAccessToken,
    buildMediaStatePayload,
    closePeerConnection,
    createPeerConnection,
    flushPendingIceCandidates,
    handleParticipantsUpdate,
    role,
    requestId ? 'has-req' : 'no-req',
  ]);

  // Switch request-specific call room seamlessly whenever active requestId changes
  useEffect(() => {
    setPeerPatientSpeech(null);
    setPeerPatientTranslation(null);
    setPeerStaffSpeech(null);
    setPeerStaffTranslation(null);

    const socket = socketRef.current;
    if (!socket || !socket.connected) return;
    if (role === 'staff' && !requestId) return;

    closePeerConnection();
    socket.emit(
      'call:join',
      {
        requestId: requestId || undefined,
        language: preferredLanguageRef.current,
        mediaState: buildMediaStatePayload(),
      },
      (ack) => {
        if (!ack?.ok) {
          if (isJoinedRef.current) {
            setConnectionError(ack?.error || 'Unable to switch call session.');
          }
          return;
        }
        handleParticipantsUpdate(ack.participants || [], isJoinedRef.current);
      }
    );
  }, [buildMediaStatePayload, closePeerConnection, handleParticipantsUpdate, requestId, role]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !socket.connected) return;
    socket.emit('call:language', { language: preferredLanguage });
  }, [preferredLanguage]);

  const acquireLocalMedia = useCallback(async () => {
    setPermissionError('');
    permissionErrorRef.current = '';

    const existing = localStreamRef.current;
    if (
      existing &&
      existing.getVideoTracks().some((t) => t.readyState === 'live')
    ) {
      return { stream: existing, error: '' };
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      const msg =
        'Camera and microphone APIs are unavailable in this browser context. Text communication remains active.';
      setPermissionError(msg);
      permissionErrorRef.current = msg;
      return { stream: null, error: msg };
    }

    const attachTrackListeners = (stream) => {
      for (const track of stream.getTracks()) {
        track.onended = () => {
          setLocalStream((prev) =>
            prev ? new MediaStream(prev.getTracks().filter((t) => t.readyState !== 'ended')) : null
          );
          if (socketRef.current && socketRef.current.connected && isJoinedRef.current) {
            socketRef.current.emit('call:media-state', buildMediaStatePayload());
          }
        };
      }
    };

    const setAcquiredStream = (stream, cameraOffState, errorMsg = '') => {
      if (localStreamRef.current && localStreamRef.current !== stream) {
        for (const oldTrack of localStreamRef.current.getTracks()) {
          try {
            oldTrack.stop();
          } catch {
            // Ignore cleanup errors
          }
        }
      }
      attachTrackListeners(stream);
      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsMicMuted(stream.getAudioTracks().length === 0);
      setIsCameraOff(cameraOffState);
      setPermissionError(errorMsg);
      permissionErrorRef.current = errorMsg;
    };

    const attempt = async () => {
      let lastError = null;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setAcquiredStream(stream, false, '');
        return { stream, error: '' };
      } catch (err) {
        lastError = err;
      }

      // Retry with flexible resolution/frameRate if default constraints hit driver/contention limits
      if (
        lastError?.name === 'NotReadableError' ||
        lastError?.name === 'TrackStartError' ||
        lastError?.name === 'OverconstrainedError'
      ) {
        try {
          const relaxed = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 640 },
              height: { ideal: 480 },
              frameRate: { ideal: 24 },
            },
            audio: true,
          });
          setAcquiredStream(relaxed, false, '');
          return { stream: relaxed, error: '' };
        } catch (relaxedErr) {
          lastError = relaxedErr;
        }

        // Try secondary physical/virtual cameras if available on this device
        if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = devices.filter((d) => d.kind === 'videoinput' && d.deviceId);
            for (const dev of videoInputs) {
              try {
                const altStream = await navigator.mediaDevices.getUserMedia({
                  video: { deviceId: { exact: dev.deviceId } },
                  audio: true,
                });
                setAcquiredStream(altStream, false, '');
                return { stream: altStream, error: '' };
              } catch {
                // Try next video input device
              }
            }
          } catch {
            // Ignore enumeration failures
          }
        }
      }

      // If microphone failed or is unavailable, still try video-only so camera works
      try {
        const videoOnlyStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        const micNote =
          'Microphone unavailable; camera is active without local audio. Text and speech translation controls remain active.';
        setAcquiredStream(videoOnlyStream, false, micNote);
        return { stream: videoOnlyStream, error: micNote };
      } catch {
        // Fall through to audio-only fallback
      }

      // Fallback to audio-only when camera is busy or missing
      if (
        lastError?.name === 'NotReadableError' ||
        lastError?.name === 'TrackStartError' ||
        lastError?.name === 'NotFoundError' ||
        lastError?.name === 'OverconstrainedError'
      ) {
        const videoErrMsg = formatMediaError(lastError);
        try {
          const audioOnlyStream = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: true,
          });
          setAcquiredStream(audioOnlyStream, true, videoErrMsg);
          return { stream: audioOnlyStream, error: videoErrMsg };
        } catch {
          // Fall through with original camera/mic error
        }
      }

      const msg = formatMediaError(lastError);
      setPermissionError(msg);
      permissionErrorRef.current = msg;
      return { stream: null, error: msg };
    };

    const promise = attempt();
    mediaPromiseRef.current = promise;
    try {
      return await promise;
    } finally {
      if (mediaPromiseRef.current === promise) {
        mediaPromiseRef.current = null;
      }
    }
  }, [buildMediaStatePayload]);

  const joinCall = useCallback(async () => {
    if (!accessTokenRef.current) {
      setConnectionError('Sign in with an authorised Google account to join video consultation.');
      return;
    }
    if (role === 'staff' && !activeRequestIdRef.current) {
      setConnectionError('Select a patient request first to join their video consultation.');
      return;
    }

    setConnectionError('');
    setIsJoining(true);
    setCallStatus('requesting-media');

    await acquireLocalMedia();

    isJoinedRef.current = true;
    setIsJoined(true);
    setIsJoining(false);

    const socket = socketRef.current;
    if (!socket || !socket.connected) {
      setConnectionError('Waiting for authenticated signaling server connection...');
      setCallStatus('connecting');
      return;
    }

    if (!pcRef.current || pcRef.current.signalingState === 'closed') {
      offerSentToRef.current = null;
    }

    const mediaState = buildMediaStatePayload();
    socket.emit(
      'call:join',
      {
        requestId: activeRequestIdRef.current || undefined,
        language: preferredLanguageRef.current,
        mediaState,
      },
      (ack) => {
        if (!ack?.ok) {
          isJoinedRef.current = false;
          setIsJoined(false);
          stopLocalMedia();
          setConnectionError(ack?.error || 'Unable to join authenticated video session.');
          setCallStatus('error');
          return;
        }
        handleParticipantsUpdate(ack.participants || [], false);
      }
    );
  }, [
    acquireLocalMedia,
    buildMediaStatePayload,
    handleParticipantsUpdate,
    role,
    stopLocalMedia,
  ]);

  const leaveCall = useCallback(() => {
    isJoinedRef.current = false;
    setIsJoined(false);
    setIsJoining(false);
    remoteSocketIdRef.current = null;
    closePeerConnection();
    stopLocalMedia();
    setCallStatus('idle');
    setConnectionError('');
    setPermissionError('');
    permissionErrorRef.current = '';
    setPeerPatientSpeech(null);
    setPeerPatientTranslation(null);
    setPeerStaffSpeech(null);
    setPeerStaffTranslation(null);

    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('call:media-state', {
        inCall: false,
        audioEnabled: false,
        videoEnabled: false,
        cameraError: '',
      });
    }
  }, [closePeerConnection, stopLocalMedia]);

  const toggleMic = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const tracks = stream.getAudioTracks();
    if (tracks.length === 0) return;
    const nextMuted = tracks[0].enabled;
    for (const track of tracks) {
      track.enabled = !nextMuted;
    }
    setIsMicMuted(nextMuted);
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('call:media-state', buildMediaStatePayload());
    }
  }, [buildMediaStatePayload]);

  const toggleCamera = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const tracks = stream.getVideoTracks();
    if (tracks.length === 0) return;
    const nextOff = tracks[0].enabled;
    for (const track of tracks) {
      track.enabled = !nextOff;
    }
    setIsCameraOff(nextOff);
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('call:media-state', buildMediaStatePayload());
    }
  }, [buildMediaStatePayload]);

  const emitLiveSpeechUpdate = useCallback((payload) => {
    if (!socketRef.current || !socketRef.current.connected) return;
    socketRef.current.emit('live:speech-update', payload);
  }, []);

  const emitLiveSpeechTranslate = useCallback((payload) => {
    return new Promise((resolve) => {
      if (!socketRef.current || !socketRef.current.connected) {
        resolve({ ok: false, translationStatus: 'unavailable', translatedText: '' });
        return;
      }
      socketRef.current.emit('live:speech-translate', payload, (ack) => {
        resolve(ack || { ok: false, translationStatus: 'unavailable', translatedText: '' });
      });
    });
  }, []);

  useEffect(() => {
    return () => {
      stopLocalMedia();
      closePeerConnection();
    };
  }, [closePeerConnection, stopLocalMedia]);

  return {
    localStream,
    remoteStream,
    isJoined,
    isJoining,
    socketConnected,
    callStatus,
    iceState,
    permissionError,
    connectionError,
    isMicMuted,
    isCameraOff,
    hasLocalAudio: Boolean(
      localStream && localStream.getAudioTracks().some((t) => t.readyState === 'live')
    ),
    hasLocalVideo: Boolean(
      localStream && localStream.getVideoTracks().some((t) => t.readyState === 'live')
    ),
    remoteParticipant,
    peerPatientSpeech,
    peerPatientTranslation,
    peerStaffSpeech,
    peerStaffTranslation,
    joinCall,
    leaveCall,
    toggleMic,
    toggleCamera,
    emitLiveSpeechUpdate,
    emitLiveSpeechTranslate,
  };
}
