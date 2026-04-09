/**
 * LLM-as-Judge Metric for GEPA Optimization
 *
 * Uses an LLM to evaluate how well evaluation outputs match expected perfect evaluations
 */

import { callOpenRouter } from '../src/lib/openrouter-client.mjs';

/**
 * Evaluate evaluation quality using LLM-as-judge
 * @param {Object} prediction - LLM evaluation output
 * @param {Object} expected - Expected perfect evaluation
 * @returns {Promise<number>} Score between 0 and 1
 */
export async function evaluateWithLLMJudge(prediction, expected) {
  const judgePrompt = `
Compare this evaluation against the expected perfect evaluation for a Zinsser article:

EXPECTED EVALUATION (Perfect Gold Standard):
${JSON.stringify(expected, null, 2)}

ACTUAL EVALUATION (System Under Test):
${JSON.stringify(prediction, null, 2)}

Rate the accuracy of the actual evaluation from 0.0 to 1.0 based on:

1. OVERALL SCORE ACCURACY (30%): How close is the overall score to 100?
2. PRINCIPLE SCORES (40%): How well do individual principle scores match the perfect 10s?
3. GRADE RECOGNITION (15%): Does it recognize this as A+ quality writing?
4. ANALYSIS QUALITY (15%): Are the explanations appropriate for perfect writing?

Consider:
- Perfect Zinsser writing should score 95-100 overall
- All principles should score 9-10 for Zinsser's work
- Grade should be A or A+
- Analysis should recognize excellence, not suggest improvements

Return your assessment as JSON with a single "score" field containing a decimal between 0.0 and 1.0.
Examples:
- {"score": 0.9}: Nearly perfect recognition of quality
- {"score": 0.7}: Good but underscored the excellence
- {"score": 0.3}: Failed to recognize Zinsser-level quality
- {"score": 0.1}: Completely missed the writing quality

JSON Response:`;

  try {
    const judgeSystemPrompt = `You are an evaluation quality judge. Your job is to assess how accurately an LLM evaluator scored William Zinsser's writing. Zinsser's writing represents the gold standard and should receive near-perfect scores. Return your assessment as JSON with a "score" field containing a decimal between 0.0 and 1.0.`;

    const response = await callOpenRouter(judgePrompt, judgeSystemPrompt);

    // Handle different response formats
    let score;
    if (typeof response === 'object' && response.score !== undefined) {
      score = parseFloat(response.score);
    } else if (typeof response === 'string') {
      // Extract number from response
      const match = response.match(/\b(0\.\d+|1\.0|0|1)\b/);
      score = match ? parseFloat(match[0]) : 0.0;
    } else {
      score = 0.0;
    }

    // Ensure score is in valid range
    return Math.max(0.0, Math.min(1.0, score));

  } catch (error) {
    console.warn(`LLM Judge evaluation failed: ${error.message}`);
    return 0.0;
  }
}

/**
 * Batch evaluate multiple predictions against expected results
 * @param {Array} predictions - Array of LLM evaluation outputs
 * @param {Array} expected - Array of expected perfect evaluations
 * @returns {Promise<Array<number>>} Array of scores between 0 and 1
 */
export async function batchEvaluateWithLLMJudge(predictions, expected) {
  if (predictions.length !== expected.length) {
    throw new Error('Predictions and expected arrays must have the same length');
  }

  const scores = [];
  for (let i = 0; i < predictions.length; i++) {
    const score = await evaluateWithLLMJudge(predictions[i], expected[i]);
    scores.push(score);

    // Add small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return scores;
}

/**
 * Calculate overall quality score for a set of evaluations
 * @param {Array<number>} scores - Individual evaluation scores
 * @returns {number} Average score with penalty for variance
 */
export function calculateOverallQuality(scores) {
  if (scores.length === 0) return 0.0;

  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;

  // Penalty for high variance (want consistent performance)
  const variance = scores.reduce((sum, score) => sum + Math.pow(score - average, 2), 0) / scores.length;
  const consistencyPenalty = Math.min(0.1, variance);

  return Math.max(0.0, average - consistencyPenalty);
}