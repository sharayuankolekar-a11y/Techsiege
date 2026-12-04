import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, MessageSquare, RotateCcw, Send } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { RequestCard } from '../components/RequestCard';
import { StatusBadge } from '../components/StatusBadge';
import { useCommunication } from '../context/CommunicationContext';
import { QUICK_RESPONSES } from '../data/quickResponses';

export function StaffDashboard() {
  const { requests, stats, backendConnected, sendStaffResponse, resetDemoSession } =
    useCommunication();

  const [filter, setFilter] = useState('all');
  const [selectedRequestId, setSelectedRequestId] = useState(
    () => requests[0]?.id || null
  );
  const [responseDraft, setResponseDraft] = useState('');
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
  };

  const handleQuickResponseClick = (quickText) => {
    setSentConfirmation('');
    setResponseDraft(quickText);
  };

  const handleSendResponse = async (event) => {
    event.preventDefault();
    if (!selectedRequest || !responseDraft.trim()) return;

    try {
      const updated = await sendStaffResponse(selectedRequest.id, responseDraft);
      if (updated) {
        setSentConfirmation(
          `Response sent to ${updated.id}. Visible on the Patient Dashboard.`
        );
      }
    } catch (err) {
      setSentConfirmation(err?.message || 'Unable to send staff response.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6F8] text-[#172B3A]">
      <Navbar variant="staff" />

      {/* Staff Operations Command Header */}
      <div className="border-b border-[#E1E8ED] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded bg-[#E6EFF7] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#245B85]">
                Clinical Staff Console
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  backendConnected
                    ? 'bg-[#DDF3F0] text-[#0D6E6B]'
                    : 'bg-[#FEF6E6] text-[#8A5300]'
                }`}
              >
                {backendConnected ? 'Backend Connected' : 'Local Mode'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#172B3A]">
              Staff Operations Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#516170]">
              Review incoming visitor requests and send clear, plain-language replies.
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await resetDemoSession();
              setResponseDraft('');
              setSentConfirmation('');
            }}
            className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-2 self-start rounded-md px-3.5 py-2 text-xs sm:self-center"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#245B85]" aria-hidden="true" />
            <span>Reset Demo Session</span>
          </button>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Unified Live KPI Bar */}
        <section
          aria-label="Request summary metrics"
          className="ab-card grid grid-cols-1 divide-y divide-[#E1E8ED] rounded-lg sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          <div className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
              Total Requests
            </p>
            <p className="mt-1 text-2xl font-bold text-[#142B4A]">{stats.total}</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
              Pending Reply
            </p>
            <p className="mt-1 text-2xl font-bold text-[#8A5300]">{stats.pending}</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
              Responded
            </p>
            <p className="mt-1 text-2xl font-bold text-[#0D6E6B]">{stats.responded}</p>
          </div>
        </section>

        {/* Master-Detail Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Queue */}
          <section className="space-y-3 lg:col-span-5" aria-labelledby="incoming-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="incoming-heading"
                className="text-xs font-semibold uppercase tracking-wider text-[#516170]"
              >
                Incoming Queue
              </h2>

              <div className="flex items-center gap-1 rounded-md border border-[#E1E8ED] bg-[#FFFFFF] p-0.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'responded', label: 'Responded' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                      filter === tab.id
                        ? 'bg-[#142B4A] text-[#FFFFFF]'
                        : 'text-[#516170] hover:bg-[#F3F6F8]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="ab-card rounded-lg p-8 text-center">
                <MessageSquare className="mx-auto h-7 w-7 text-[#637381]" aria-hidden="true" />
                <p className="mt-2.5 text-sm font-semibold text-[#172B3A]">
                  No requests in this view
                </p>
                <p className="mt-1 text-xs text-[#516170]">
                  Switch filters or submit a request from the Patient View.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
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

          {/* Right Reply Editor */}
          <section className="lg:col-span-7" aria-labelledby="details-heading">
            <div className="ab-card overflow-hidden rounded-lg lg:sticky lg:top-20">
              {!selectedRequest ? (
                <div className="p-12 text-center text-sm text-[#516170]">
                  Select a request from the queue to view details and reply.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#284973] bg-[#142B4A] px-5 py-4 text-[#FFFFFF]">
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#9AB0C7]">
                        {selectedRequest.id} &middot; {selectedRequest.createdAt}
                      </span>
                      <h2
                        id="details-heading"
                        className="mt-0.5 text-lg font-semibold text-[#FFFFFF]"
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

                  <div className="space-y-5 p-5 sm:p-6">
                    <div className="border-l-4 border-[#159A96] bg-[#F3F6F8] py-3 pl-4 pr-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#637381]">
                        Visitor Message
                      </p>
                      <p className="mt-1 text-base font-semibold text-[#172B3A]">
                        {selectedRequest.message}
                      </p>
                    </div>

                    {selectedRequest.selectedPictograms?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedRequest.selectedPictograms.map((pic) => (
                          <span
                            key={pic.id}
                            className="rounded border border-[#A8DFD8] bg-[#DDF3F0] px-2.5 py-1 text-xs font-semibold text-[#0D6E6B]"
                          >
                            {pic.label}
                          </span>
                        ))}
                      </div>
                    )}

                    {selectedRequest.simplifiedExplanation && (
                      <div className="rounded-md border border-[#A8DFD8] bg-[#DDF3F0] p-3.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6B]">
                          Simplified View Shown to Visitor
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm text-[#172B3A]">
                          {selectedRequest.simplifiedExplanation}
                        </p>
                      </div>
                    )}

                    {selectedRequest.clarificationNote && (
                      <div className="rounded-md border border-[#E6CFA0] bg-[#FEF6E6] p-3.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A5300]">
                          Visitor Clarification Requested
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#172B3A]">
                          {selectedRequest.clarificationNote}
                        </p>
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#637381]">
                        Quick Replies
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {QUICK_RESPONSES.map((text) => (
                          <button
                            key={text}
                            type="button"
                            onClick={() => handleQuickResponseClick(text)}
                            className="ab-btn-secondary min-h-[36px] rounded-md px-3 py-1.5 text-left text-xs font-medium"
                          >
                            {text}
                          </button>
                        ))}
                      </div>
                    </div>

                    <form
                      onSubmit={handleSendResponse}
                      className="space-y-3 border-t border-[#E1E8ED] pt-4"
                    >
                      <label
                        htmlFor="staff-response-textarea"
                        className="block text-sm font-semibold text-[#172B3A]"
                      >
                        Staff Response
                      </label>
                      <textarea
                        id="staff-response-textarea"
                        rows={4}
                        value={responseDraft}
                        onChange={(e) => {
                          setSentConfirmation('');
                          setResponseDraft(e.target.value);
                        }}
                        placeholder="Write a clear, calm instruction (e.g., Please go to counter number 3 with your appointment slip.)"
                        className="ab-input w-full resize-y rounded-md p-3.5 text-sm sm:text-base"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-[#637381]">
                          Keep sentences short and direct.
                        </span>

                        <button
                          type="submit"
                          disabled={!responseDraft.trim()}
                          className="ab-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-md px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>Send Response</span>
                        </button>
                      </div>
                    </form>

                    {sentConfirmation && (
                      <div
                        className="flex items-center gap-2 rounded-md border border-[#A8DFD8] bg-[#DDF3F0] px-3.5 py-2.5 text-sm font-semibold text-[#0D6E6B]"
                        role="status"
                        aria-live="polite"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#159A96]" aria-hidden="true" />
                        <span>{sentConfirmation}</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
