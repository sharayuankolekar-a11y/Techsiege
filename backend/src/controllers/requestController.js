const groqAiService = require('../services/groqAiService');
const requestService = require('../services/requestService');
const { AppError } = require('../utils/appError');

async function getAllRequests(req, res) {
  const { status, category, search } = req.validated.query;
  const result = await requestService.listRequests({ status, category, search });

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function getRequest(req, res) {
  const { id } = req.validated.params;
  const request = await requestService.getRequestById(id);

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function createRequest(req, res) {
  const request = await requestService.createRequest(req.validated.body);

  res.status(201).json({
    success: true,
    data: { request },
  });
}

async function respondToRequest(req, res) {
  const { id } = req.validated.params;
  const { staffResponse } = req.validated.body;
  const request = await requestService.respondToRequest(id, { staffResponse });

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function confirmRequestUnderstanding(req, res) {
  const { id } = req.validated.params;
  const request = await requestService.confirmUnderstanding(id);

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function clarifyRequest(req, res) {
  const { id } = req.validated.params;
  const { clarificationNote } = req.validated.body;
  const request = await requestService.submitClarification(id, { clarificationNote });

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function simplifyRequestResponse(req, res) {
  const { id } = req.validated.params;
  const existing = await requestService.getRequestById(id);

  if (!existing.staffResponse) {
    throw new AppError(
      'Cannot simplify explanation before staff has sent a response.',
      400,
      'NO_STAFF_RESPONSE'
    );
  }

  const aiResult = await groqAiService.simplifyText({
    text: existing.staffResponse,
    language: existing.language || 'en',
  });

  const updated = await requestService.saveSimplifiedExplanation(id, {
    simplifiedExplanation: aiResult.simplifiedText,
    explanationSource: aiResult.source,
  });

  res.status(200).json({
    success: true,
    simplifiedText: aiResult.simplifiedText,
    source: aiResult.source,
    model: aiResult.model,
    data: { request: updated },
  });
}

async function deleteRequest(req, res) {
  const { id } = req.validated.params;
  const removed = await requestService.deleteRequest(id);

  res.status(200).json({
    success: true,
    data: { deletedId: removed.id },
  });
}

async function resetDemoSession(_req, res) {
  const result = await requestService.resetSession();

  res.status(200).json({
    success: true,
    data: result,
  });
}

module.exports = {
  getAllRequests,
  getRequest,
  createRequest,
  respondToRequest,
  confirmRequestUnderstanding,
  clarifyRequest,
  simplifyRequestResponse,
  deleteRequest,
  resetDemoSession,
};
