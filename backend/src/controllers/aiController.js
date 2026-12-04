const groqAiService = require('../services/groqAiService');
const requestService = require('../services/requestService');
const { AppError } = require('../utils/appError');

async function simplifyText(req, res) {
  const { text, language, requestId } = req.validated.body;

  if (requestId && !req.user) {
    throw new AppError(
      'Authentication required to save a simplified explanation to a request.',
      401,
      'AUTH_REQUIRED'
    );
  }

  const result = await groqAiService.simplifyText({ text, language });

  let updatedRequest = null;
  if (requestId) {
    updatedRequest = await requestService.saveSimplifiedExplanation(
      requestId,
      {
        simplifiedExplanation: result.simplifiedText,
        explanationSource: result.source,
      },
      req.user
    );
  }

  res.status(200).json({
    success: true,
    simplifiedText: result.simplifiedText,
    source: result.source,
    language: result.language,
    model: result.model,
    ...(updatedRequest ? { data: { request: updatedRequest } } : {}),
  });
}

async function translateText(req, res) {
  const { text, targetLanguage, sourceLanguage } = req.validated.body;
  const result = await groqAiService.translateText({
    text,
    targetLanguage,
    sourceLanguage,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function suggestResponses(req, res) {
  const { message, category, language } = req.validated.body;
  const result = await groqAiService.suggestStaffResponses({
    message,
    category,
    language,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
}

module.exports = {
  simplifyText,
  translateText,
  suggestResponses,
};
