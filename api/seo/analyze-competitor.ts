import type { ApiRequestLike, ApiResponseLike } from '../_lib/inquiryService.js';
import { handleAnalyzeCompetitorRequest } from '../_lib/seoService.js';

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  return handleAnalyzeCompetitorRequest(req, res);
}
