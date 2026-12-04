const { z } = require('zod');
const { COMMUNICATION_OPTIONS } = require('../config/constants');

const VALID_LANGUAGE_CODES = ['en', 'kn', 'hi'];
const VALID_PICTOGRAM_IDS = new Set(COMMUNICATION_OPTIONS.map((item) => item.id));

const pictogramItemSchema = z.union([
  z.string().trim().min(1),
  z.object({
    id: z.string().trim().min(1, 'Pictogram id is required'),
    label: z.string().trim().min(1).max(200).optional(),
    category: z.string().trim().min(1).max(100).optional(),
  }),
]);

const createRequestSchema = z
  .object({
    selectedPictograms: z.array(pictogramItemSchema).max(10).optional().default([]),
    customMessage: z.string().trim().max(400, 'Custom message cannot exceed 400 characters').optional().default(''),
    language: z.enum(VALID_LANGUAGE_CODES).optional().default('en'),
  })
  .superRefine((data, ctx) => {
    const hasPictograms = data.selectedPictograms.length > 0;
    const hasCustomMessage = data.customMessage.trim().length > 0;

    if (!hasPictograms && !hasCustomMessage) {
      ctx.addIssue({
        code: 'custom',
        path: ['customMessage'],
        message: 'Provide at least one selected pictogram or a custom message.',
      });
    }

    data.selectedPictograms.forEach((item, index) => {
      const id = typeof item === 'string' ? item : item.id;
      const hasCustomLabel = typeof item === 'object' && item.label && item.label.trim().length > 0;
      if (!VALID_PICTOGRAM_IDS.has(id) && !hasCustomLabel) {
        ctx.addIssue({
          code: 'custom',
          path: ['selectedPictograms', index],
          message: `Unknown pictogram id "${id}". Provide a valid pictogram id or include a label.`,
        });
      }
    });
  });

const listRequestsQuerySchema = z.object({
  status: z.enum(['all', 'pending', 'responded']).optional().default('all'),
  category: z.string().trim().max(100).optional(),
  search: z.string().trim().max(200).optional(),
});

const requestIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, 'Request ID is required')
    .max(50, 'Request ID is too long')
    .regex(/^[A-Za-z0-9_-]+$/, 'Request ID contains invalid characters'),
});

const respondRequestSchema = z
  .object({
    staffResponse: z.string().trim().max(1000).optional(),
    responseText: z.string().trim().max(1000).optional(),
  })
  .transform((data) => ({
    staffResponse: (data.staffResponse || data.responseText || '').trim(),
  }))
  .refine((data) => data.staffResponse.length > 0, {
    path: ['staffResponse'],
    message: 'Staff response message is required.',
  });

const clarifyRequestSchema = z
  .object({
    clarificationNote: z.string().trim().max(500).optional(),
    correctionText: z.string().trim().max(500).optional(),
  })
  .transform((data) => ({
    clarificationNote: (data.clarificationNote || data.correctionText || '').trim(),
  }))
  .refine((data) => data.clarificationNote.length > 0, {
    path: ['clarificationNote'],
    message: 'Clarification message is required.',
  });

module.exports = {
  createRequestSchema,
  listRequestsQuerySchema,
  requestIdParamSchema,
  respondRequestSchema,
  clarifyRequestSchema,
};
