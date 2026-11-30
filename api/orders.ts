import {
  handleInquiryRequest,
  type ApiRequestLike,
  type ApiResponseLike,
} from './_lib/inquiryService.js';

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  return handleInquiryRequest(req, res, 'product-report');
}
