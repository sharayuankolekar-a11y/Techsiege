const {
  ACCESSIBILITY_NEEDS,
  COMMUNICATION_OPTIONS,
  LANGUAGE_OPTIONS,
  QUICK_RESPONSES,
} = require('../config/constants');

function getCommunicationOptions(_req, res) {
  res.status(200).json({
    success: true,
    data: {
      communicationOptions: COMMUNICATION_OPTIONS,
      languageOptions: LANGUAGE_OPTIONS,
      quickResponses: QUICK_RESPONSES,
      accessibilityNeeds: ACCESSIBILITY_NEEDS,
    },
  });
}

module.exports = { getCommunicationOptions };
