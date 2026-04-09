/**
 * Ad Copy LLM Evaluator
 *
 * LLM-powered evaluation using proven copywriting frameworks
 * Provides AI-based contextual analysis with performance predictions
 */

import { callOpenRouter, isOpenRouterConfigured } from '../lib/openrouter-client.mjs';
import {
  getSystemPrompt,
  getEvaluationPrompt,
  getComparisonPrompt,
  calculateWeightedScore,
  getGradeInterpretation,
  getPlatformOptimizationPrompt
} from '../lib/ad-copy-llm-prompt.mjs';
import { trackZinsserAnalysis, trackZinsserComparison } from '../lib/langfuse-client.mjs';
import { saveEvaluation } from '../lib/database.mjs';

/**
 * Evaluate ad copy content using LLM
 */
export async function evaluateAdCopyLLM(contents, options = {}) {
  // Check if OpenRouter is configured
  if (!isOpenRouterConfigured()) {
    throw new Error('OpenRouter API not configured. Please set up OPENROUTER_API_KEY in Doppler.');
  }

  // Handle comparison mode
  if (options.compare && contents.length > 1) {
    return evaluateMultipleAdCopiesLLM(contents, options);
  }

  // Single ad copy evaluation
  const content = contents[0];
  return evaluateSingleAdCopyLLM(content.content, {
    ...options,
    fileName: content.file
  });
}

/**
 * Evaluate single ad copy with LLM
 */
async function evaluateSingleAdCopyLLM(content, options = {}) {
  const startTime = Date.now();

  // Extract metadata
  const wordCount = content.split(/\s+/).length;
  const metadata = {
    wordCount,
    fileName: options.fileName || 'ad-copy.txt',
    evaluatorType: 'ad-copy-llm',
    platform: options.platform || 'facebook'
  };

  try {
    // Generate prompts
    const systemPrompt = getSystemPrompt();
    let evaluationPrompt = getEvaluationPrompt(content, metadata);

    // Add platform-specific guidance if specified
    if (options.platform) {
      evaluationPrompt += getPlatformOptimizationPrompt(content, options.platform);
    }

    // Call LLM for evaluation
    const llmResult = await callOpenRouter(evaluationPrompt, systemPrompt);

    // Process and validate result
    let evaluation;
    if (typeof llmResult === 'object' && llmResult.overallScore !== undefined) {
      evaluation = llmResult;
    } else {
      // Fallback if LLM doesn't return expected format
      evaluation = {
        overallScore: 70,
        interpretation: getGradeInterpretation(70),
        framework: {
          detected: 'Unknown',
          confidence: 50,
          compliance: 'Unable to parse LLM response'
        },
        principles: {
          framework_compliance: { score: 7, analysis: 'Unable to parse LLM response' },
          headline_strength: { score: 7, analysis: 'Unable to parse LLM response' },
          value_proposition_clarity: { score: 7, analysis: 'Unable to parse LLM response' },
          emotional_triggers: { score: 7, analysis: 'Unable to parse LLM response' },
          cta_effectiveness: { score: 7, analysis: 'Unable to parse LLM response' },
          platform_optimization: { score: 7, analysis: 'Unable to parse LLM response' }
        },
        performance_prediction: {
          ctr_estimate: { value: 2.5, confidence: 'low', reasoning: 'Unable to parse LLM response' },
          cvr_estimate: { value: 3.0, confidence: 'low', reasoning: 'Unable to parse LLM response' },
          engagement_score: 5,
          virality_potential: 'medium'
        },
        platform_analysis: {
          current_platform: metadata.platform,
          optimization_score: 5,
          platform_fit: 'fair',
          alternative_platforms: [],
          format_suggestions: []
        },
        suggestions: ['LLM evaluation could not be parsed - using fallback scores']
      };
    }

    // Ensure score calculation is correct
    if (!evaluation.overallScore && evaluation.principles) {
      evaluation.overallScore = calculateWeightedScore(evaluation.principles);
    }

    // Add interpretation if missing
    if (!evaluation.interpretation) {
      evaluation.interpretation = getGradeInterpretation(evaluation.overallScore);
    }

    // Add metadata to result
    const result = {
      ...evaluation,
      evaluationType: 'ad-copy-llm',
      evaluationTime: Date.now() - startTime,
      metadata
    };

    // Track with Langfuse if enabled (reusing blog tracking for now)
    let traceId = null;
    if (!options.noTracking) {
      const langfuseResult = await trackZinsserAnalysis(metadata.fileName, result);
      if (langfuseResult && langfuseResult.traceId) {
        traceId = langfuseResult.traceId;
        result.traceId = traceId;
        result.traceUrl = `https://cloud.langfuse.com/trace/${traceId}`;
      }
    }

    // Save to database if requested
    if (options.saveTrace && traceId) {
      await saveEvaluation({
        contentId: options.contentId,
        traceId: traceId,
        score: result.overallScore,
        evaluationType: 'ad-copy-llm',
        metadata: result
      });
    }

    return result;
  } catch (error) {
    throw error;
  }
}

/**
 * Compare multiple ad copies with LLM
 */
async function evaluateMultipleAdCopiesLLM(adCopies, options = {}) {
  const startTime = Date.now();

  try {
    // Prepare ad copies with content and platform info
    const adCopiesWithContent = adCopies.map(adCopy => {
      if (typeof adCopy === 'string') {
        return { file: 'ad-copy', content: adCopy, platform: options.platform || 'facebook' };
      }
      return {
        ...adCopy,
        platform: adCopy.platform || options.platform || 'facebook'
      };
    });

    // Generate prompts
    const systemPrompt = getSystemPrompt();
    const comparisonPrompt = getComparisonPrompt(adCopiesWithContent);

    // Call LLM for comparison
    const llmResult = await callOpenRouter(comparisonPrompt, systemPrompt);

    // Process and validate result
    let comparison;
    if (typeof llmResult === 'object' && llmResult.ads) {
      comparison = llmResult;
    } else {
      // Fallback if LLM doesn't return expected format
      comparison = {
        ads: adCopiesWithContent.map((adCopy, idx) => ({
          file: adCopy.file,
          score: 70,
          rank: idx + 1,
          interpretation: getGradeInterpretation(70),
          framework: {
            detected: 'Unknown',
            confidence: 50
          },
          principles: {
            framework_compliance: 7,
            headline_strength: 7,
            value_proposition_clarity: 7,
            emotional_triggers: 7,
            cta_effectiveness: 7,
            platform_optimization: 7
          },
          performance: {
            predicted_ctr: 2.5,
            predicted_cvr: 3.0,
            confidence: 'low'
          },
          standout_strength: 'Unable to parse LLM response',
          critical_weakness: 'Unable to parse LLM response'
        })),
        summary: {
          best: { file: adCopiesWithContent[0].file, score: 70 },
          worst: { file: adCopiesWithContent[adCopiesWithContent.length - 1].file, score: 70 },
          average_score: 70,
          common_strengths: [],
          common_weaknesses: [],
          industry_benchmark: 'Unable to assess',
          performance_spread: 'Unable to assess'
        },
        cross_learning: [],
        optimization_opportunities: [],
        market_insights: {
          trends_identified: [],
          framework_effectiveness: 'Unable to assess',
          platform_considerations: 'Unable to assess'
        },
        testing_recommendations: []
      };
    }

    // Ensure all ads have proper scores and interpretations
    comparison.ads = comparison.ads.map(ad => {
      if (!ad.score && ad.principles) {
        ad.score = calculateWeightedScore(ad.principles);
      }
      if (!ad.interpretation) {
        ad.interpretation = getGradeInterpretation(ad.score);
      }
      return ad;
    });

    // Sort by score and assign ranks
    comparison.ads.sort((a, b) => b.score - a.score);
    comparison.ads.forEach((ad, idx) => {
      ad.rank = idx + 1;
    });

    // Update summary if needed
    if (!comparison.summary || !comparison.summary.average_score) {
      const scores = comparison.ads.map(a => a.score);
      comparison.summary = {
        ...comparison.summary,
        best: comparison.ads[0],
        worst: comparison.ads[comparison.ads.length - 1],
        average_score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      };
    }

    // Format result
    const result = {
      evaluationType: 'ad-copy-comparison',
      evaluatorType: 'ad-copy-llm',
      adCopyCount: comparison.ads.length,
      ads: comparison.ads,
      summary: comparison.summary,
      crossLearning: comparison.cross_learning || [],
      optimizationOpportunities: comparison.optimization_opportunities || [],
      marketInsights: comparison.market_insights || {},
      testingRecommendations: comparison.testing_recommendations || [],
      evaluationTime: Date.now() - startTime
    };

    // Track with Langfuse if enabled
    if (!options.noTracking) {
      const langfuseResult = await trackZinsserComparison(result.ads);
      if (langfuseResult && langfuseResult.traceId) {
        result.traceId = langfuseResult.traceId;
        result.traceUrl = `https://cloud.langfuse.com/trace/${langfuseResult.traceId}`;
      }
    }

    return result;
  } catch (error) {
    throw error;
  }
}

export default evaluateAdCopyLLM;