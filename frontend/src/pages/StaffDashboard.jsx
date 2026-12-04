import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Inbox,
  Info,
  MessageSquare,
  RotateCcw,
  Send,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import ActionCard from '../components/ActionCard';
import { RequestCard } from '../components/RequestCard';
import { StatusBadge } from '../components/StatusBadge';
import { useCommunication } from '../context/CommunicationContext';
import { LANGUAGE_OPTIONS } from '../data/communicationOptions';
import { QUICK_RESPONSES } from '../data/quickResponses';

const LANGUAGE_LABELS = Object.fromEntries(LANGUAGE_OPTIONS.map(({ code, label }) => [code, label]));

export function StaffDashboard() {
  const {
    requests,
    stats,
    sendStaffResponse,
    resetDemoSession,
  } = useCommunication();

  const [filter, setFilter] = useState('all');
  const [selectedRequestId, setSelectedRequestId] = useState(
    () => requests[0]?.id || null
  );
  const [responseDraft, setResponseDraft] = useState('');
  const [instructionDraft, setInstructionDraft] = useState({ whatToDo: '', whereToGo: '', whatToCarry: '' });
  const [sentConfirmation, setSentConfirmation] = useState('');

  useEffect(() => {
    if (requests.length > 0 && !requests.some((r) => r.id === selectedRequestId)) {
      setSelectedRequestId(requests[0].id);
    }
  }, [requests, selectedRequestId]);

  const filteredRequests = useMemo(() => {
    if (filter === 'pending') {
      return requests.filter((r) => r.status === 'pending');
    }
    if (filter === 'responded') {
      return requests.filter((r) => r.status === 'responded');
    }
    return requests;
  }, [filter, requests]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) || null,
    [requests, selectedRequestId]
  );

  const handleOpenRequest = (requestId) => {
    setSelectedRequestId(requestId);
    setSentConfirmation('');
    const target = requests.find((r) => r.id === requestId);
    setResponseDraft(target?.staffResponse || '');
    setInstructionDraft(target?.staffInstructions || { whatToDo: '', whereToGo: '', whatToCarry: '' });
  };

  const handleQuickResponseClick = (quickText) => {
    setSentConfirmation('');
    setResponseDraft(quickText);
  };

  const handleSendResponse = (event) => {
    event.preventDefault();
    if (!selectedRequest || !responseDraft.trim()) return;

    const updated = sendStaffResponse(selectedRequest.id, responseDraft, instructionDraft);
    if (updated) {
      setSentConfirmation(
        `Response sent to ${updated.id}. Now visible on the Patient Dashboard.`
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="staff" />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-7 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header / Mode bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F294A] sm:text-3xl">
              Staff Operations Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review incoming visitor requests and send clear, accessible responses.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetDemoSession();
              setResponseDraft('');
              setInstructionDraft({ whatToDo: '', whereToGo: '', whatToCarry: '' });
              setSentConfirmation('');
            }}
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Demo Session</span>
          </button>
        </div>

        {/* Demo Mode Note */}
        <div className="flex items-center gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-sm text-slate-700">
          <Info className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-[#0F294A]">Local Demo Data &amp; In-Memory Sync:</strong>{' '}
            Counts include the initial sample request plus requests sent from the Patient View during this session.
          </span>
        </div>

        {/* Overview cards */}
        <section
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          aria-label="Request summary metrics"
        >
          <div className="ab-card rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-600">
                Total Requests
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#0F294A]">
                <Inbox className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#0F294A]">{stats.total}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Active demo session
            </p>
          </div>

          <div className="ab-card rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-600">
                Pending Requests
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-800">{stats.pending}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Awaiting staff reply
            </p>
          </div>

          <div className="ab-card rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-600">
                Responded Requests
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#0D7A73]">{stats.responded}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Replies delivered
            </p>
          </div>
        </section>

        {/* Main Workspace: Incoming List + Request Details */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Incoming Requests Section */}
          <section className="space-y-4 lg:col-span-5" aria-labelledby="incoming-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="incoming-heading" className="text-lg font-bold text-slate-900">
                Incoming Requests
              </h2>

              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'responded', label: 'Responded' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      filter === tab.id
                        ? 'bg-[#0F294A] text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="ab-card rounded-2xl p-8 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                <p className="mt-3 text-base font-semibold text-slate-800">
                  No requests in this view
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Switch filter or send a request from the Patient View to test.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRequests.map((req) => (
                  <RequestCard
                    key={req.id}
                    request={req}
                    isSelected={selectedRequest?.id === req.id}
                    onOpen={handleOpenRequest}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Request Details Panel */}
          <section className="lg:col-span-7" aria-labelledby="details-heading">
            <div className="ab-card sticky top-24 rounded-2xl p-5 shadow-sm sm:p-6">
              {!selectedRequest ? (
                <div className="py-12 text-center">
                  <p className="text-base font-semibold text-slate-800">
                    Select a request to inspect details and reply
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Request Details &middot; {selectedRequest.id}
                      </span>
                      <h2
                        id="details-heading"
                        className="mt-0.5 text-xl font-bold text-[#0F294A]"
                      >
                        {selectedRequest.category}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={selectedRequest.status} />
                      {selectedRequest.patientFeedback === 'understood' && (
                        <StatusBadge status="understood" />
                      )}
                    </div>
                  </div>

                  {/* Original User Message */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Original Visitor Message
                    </p>
                    <p className="mt-1.5 text-lg font-semibold text-slate-900">
                      {selectedRequest.message}
                    </p>
                  </div>

                  {selectedRequest.voiceRecording && (
                    <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-teal-900">
                        Visitor voice recording
                      </p>
                      <audio
                        controls
                        preload="metadata"
                        src={selectedRequest.voiceRecording}
                        aria-label={`Voice recording attached to ${selectedRequest.id}`}
                        className="mt-2 w-full"
                      />
                    </div>
                  )}

                  {(selectedRequest.mode || selectedRequest.serviceRequest || selectedRequest.language) && (
                    <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-teal-900">Requested service &amp; language</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {selectedRequest.mode === 'hospital' ? 'Hospital' : selectedRequest.mode === 'public_service' ? 'Public service' : 'General'}
                        {selectedRequest.serviceRequest ? ` · ${selectedRequest.serviceRequest}` : ''}
                        {selectedRequest.language ? ` · ${LANGUAGE_LABELS[selectedRequest.language] ?? selectedRequest.language}` : ''}
                      </p>
                    </div>
                  )}

                  {/* Selected Pictograms */}
                  {selectedRequest.selectedPictograms?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Selected Pictograms
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedRequest.selectedPictograms.map((pic) => (
                          <span
                            key={pic.id}
                            className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-semibold text-[#0D7A73]"
                          >
                            {pic.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Simplified message / clarification if available */}
                  {selectedRequest.simplifiedExplanation && (
                    <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#0F294A]">
                        Simplified View Shown to Visitor
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm font-medium text-slate-800">
                        {selectedRequest.simplifiedExplanation}
                      </p>
                    </div>
                  )}

                  {selectedRequest.clarificationNote && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
                        Visitor Requested Clarification
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedRequest.clarificationNote}
                      </p>
                    </div>
                  )}

                  {/* Quick Response Buttons */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Quick Responses
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {QUICK_RESPONSES.map((text) => (
                        <button
                          key={text}
                          type="button"
                          onClick={() => handleQuickResponseClick(text)}
                          className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-left text-sm font-semibold text-slate-800 transition-colors hover:border-[#0D7A73] hover:bg-teal-50/50"
                        >
                          {text}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Response Form */}
                  <form onSubmit={handleSendResponse} className="space-y-3">
                    <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4">
                      <legend className="px-1 text-sm font-bold text-slate-900">Visual action card (optional)</legend>
                      {[
                        ['whereToGo', 'Where to go'],
                        ['whatToCarry', 'What to carry'],
                        ['whatToDo', 'What to do'],
                      ].map(([key, label]) => (
                        <label key={key} className="block text-sm font-semibold text-slate-800">
                          {label}
                          <input
                            value={instructionDraft[key]}
                            onChange={(event) => setInstructionDraft((current) => ({ ...current, [key]: event.target.value }))}
                            className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base font-normal"
                          />
                        </label>
                      ))}
                      <ActionCard instruction={instructionDraft} />
                    </fieldset>
                    <label
                      htmlFor="staff-response-textarea"
                      className="block text-sm font-bold text-slate-900"
                    >
                      Staff Response Message
                    </label>
                    <textarea
                      id="staff-response-textarea"
                      rows={4}
                      value={responseDraft}
                      onChange={(e) => {
                        setSentConfirmation('');
                        setResponseDraft(e.target.value);
                      }}
                      placeholder="Type a clear, calm instruction for the visitor (e.g., Please go to counter number 3 and bring your appointment document.)"
                      className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50/60 p-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-medium text-slate-500">
                        Keep sentences short and direct for easier understanding.
                      </span>

                      <button
                        type="submit"
                        disabled={!responseDraft.trim()}
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F294A] px-6 py-2.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#173a66] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Send Response</span>
                      </button>
                    </div>
                  </form>

                  {sentConfirmation && (
                    <div
                      className="flex items-start gap-2.5 rounded-xl border border-teal-300 bg-teal-50 p-4 text-sm font-semibold text-[#0D7A73]"
                      role="status"
                      aria-live="polite"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>{sentConfirmation}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
