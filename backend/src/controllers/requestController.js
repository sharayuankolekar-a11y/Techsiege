const groqAiService = require('../services/groqAiService');
const requestService = require('../services/requestService');
const { AppError } = require('../utils/appError');

async function getAllRequests(req, res) {
  const { status, category, search } = req.validated.query;
  const result = await requestService.listRequests(
    { status, category, search },
    req.user
  );

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function getRequest(req, res) {
  const { id } = req.validated.params;
  const request = await requestService.getRequestById(id, req.user);

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function createRequest(req, res) {
  const request = await requestService.createRequest(req.validated.body, req.user);

  res.status(201).json({
    success: true,
    data: { request },
  });
}

async function respondToRequest(req, res) {
  const { id } = req.validated.params;
  const { staffResponse } = req.validated.body;
  const request = await requestService.respondToRequest(
    id,
    { staffResponse },
    req.user
  );

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function confirmRequestUnderstanding(req, res) {
  const { id } = req.validated.params;
  const request = await requestService.confirmUnderstanding(id, req.user);

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function repeatRequestResponse(req, res) {
  const { id } = req.validated.params;
  const request = await requestService.requestRepeat(id, req.user);

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function clarifyRequest(req, res) {
  const { id } = req.validated.params;
  const { clarificationNote } = req.validated.body;
  const request = await requestService.submitClarification(
    id,
    { clarificationNote },
    req.user
  );

  res.status(200).json({
    success: true,
    data: { request },
  });
}

async function simplifyRequestResponse(req, res) {
  const { id } = req.validated.params;
  const existing = await requestService.getRequestById(id, req.user);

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

  const updated = await requestService.saveSimplifiedExplanation(
    id,
    {
      simplifiedExplanation: aiResult.simplifiedText,
      explanationSource: aiResult.source,
    },
    req.user
  );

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
  const removed = await requestService.deleteRequest(id, req.user);

  res.status(200).json({
    success: true,
    data: { deletedId: removed.id },
  });
}

async function resetDemoSession(req, res) {
  const result = await requestService.resetSession(req.user);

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
  repeatRequestResponse,
  clarifyRequest,
  simplifyRequestResponse,
  deleteRequest,
  resetDemoSession,
};
