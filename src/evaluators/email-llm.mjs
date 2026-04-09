/**
 * Email LLM Evaluator
 *
 * LLM-powered evaluation using Alex Hormozi's cold email principles
 * Provides AI-based contextual analysis for email copywriting effectiveness
 */

import { callOpenRouter, isOpenRouterConfigured } from '../lib/openrouter-client.mjs';
import {
  getSystemPrompt,
  getEvaluationPrompt,
  getComparisonPrompt,
  calculateWeightedScore,
  getGradeInterpretation
} from '../lib/hormozi-llm-prompt.mjs';
import { trackZinsserAnalysis, trackZinsserComparison } from '../lib/langfuse-client.mjs';
import { saveEvaluation } from '../lib/database.mjs';

/**
 * Evaluate email content using LLM
 */
export async function evaluateEmailLLM(contents, options = {}) {
  // Check if OpenRouter is configured
  if (!isOpenRouterConfigured()) {
    throw new Error('OpenRouter API not configured. Please set up OPENROUTER_API_KEY in Doppler.');
  }

  // Handle comparison mode
  if (options.compare && contents.length > 1) {
    return evaluateMultipleEmailsLLM(contents, options);
  }

  // Single email evaluation
  const content = contents[0];
  return evaluateSingleEmailLLM(content.content, { ...options, fileName: content.file });
}

/**
 * Evaluate single email with LLM
 */
async function evaluateSingleEmailLLM(content, options = {}) {
  const startTime = Date.now();

  // Extract metadata
  const wordCount = content.split(/\s+/).length;
  const metadata = {
    wordCount,
    fileName: options.fileName || 'email.txt',
    evaluatorType: 'email-llm'
  };

  try {
    // Generate prompts
    const systemPrompt = getSystemPrompt();
    const evaluationPrompt = getEvaluationPrompt(content, metadata);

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
        principles: {
          value_first_approach: { score: 7, analysis: 'Unable to parse LLM response' },
          personalization_research: { score: 7, analysis: 'Unable to parse LLM response' },
          clarity_simplicity: { score: 7, analysis: 'Unable to parse LLM response' },
          offer_quality: { score: 7, analysis: 'Unable to parse LLM response' },
          psychological_triggers: { score: 7, analysis: 'Unable to parse LLM response' },
          anti_spam_optimization: { score: 7, analysis: 'Unable to parse LLM response' }
        },
        deliverability: {
          prediction: 'medium',
          reasoning: 'Unable to parse LLM response',
          risks: []
        },
        response_likelihood: {
          prediction: 'medium',
          reasoning: 'Unable to parse LLM response',
          conversion_factors: []
        },
        suggestions: ['LLM evaluation could not be parsed - using fallback scores'],
        hormozi_score: 70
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

    // Ensure hormozi_score matches overallScore
    evaluation.hormozi_score = evaluation.overallScore;

    // Add metadata to result
    const result = {
      ...evaluation,
      evaluationType: 'email-llm',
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
        evaluationType: 'email-llm',
        metadata: result
      });
    }

    return result;
  } catch (error) {
    throw error;
  }
}

/**
 * Compare multiple emails with LLM
 */
async function evaluateMultipleEmailsLLM(emails, options = {}) {
  const startTime = Date.now();

  try {
    // Prepare emails with content
    const emailsWithContent = emails.map(email => {
      if (typeof email === 'string') {
        return { file: 'email', content: email };
      }
      return email;
    });

    // Generate prompts
    const systemPrompt = getSystemPrompt();
    const comparisonPrompt = getComparisonPrompt(emailsWithContent);

    // Call LLM for comparison
    const llmResult = await callOpenRouter(comparisonPrompt, systemPrompt);

    // Process and validate result
    let comparison;
    if (typeof llmResult === 'object' && llmResult.emails) {
      comparison = llmResult;
    } else {
      // Fallback if LLM doesn't return expected format
      comparison = {
        emails: emailsWithContent.map((email, idx) => ({
          file: email.file,
          score: 70,
          rank: idx + 1,
          interpretation: getGradeInterpretation(70),
          principles: {
            value_first_approach: 7,
            personalization_research: 7,
            clarity_simplicity: 7,
            offer_quality: 7,
            psychological_triggers: 7,
            anti_spam_optimization: 7
          },
          deliverability: 'medium',
          response_likelihood: 'medium'
        })),
        summary: {
          best: { file: emailsWithContent[0].file, score: 70 },
          worst: { file: emailsWithContent[emailsWithContent.length - 1].file, score: 70 },
          averageScore: 70
        }
      };
    }

    // Ensure all emails have proper scores and interpretations
    comparison.emails = comparison.emails.map(email => {
      if (!email.score && email.principles) {
        email.score = calculateWeightedScore(email.principles);
      }
      if (!email.interpretation) {
        email.interpretation = getGradeInterpretation(email.score);
      }
      return email;
    });

    // Sort by score and assign ranks
    comparison.emails.sort((a, b) => b.score - a.score);
    comparison.emails.forEach((email, idx) => {
      email.rank = idx + 1;
    });

    // Update summary
    if (!comparison.summary || !comparison.summary.averageScore) {
      const scores = comparison.emails.map(a => a.score);
      comparison.summary = {
        ...comparison.summary,
        best: comparison.emails[0],
        worst: comparison.emails[comparison.emails.length - 1],
        averageScore: scores.reduce((a, b) => a + b, 0) / scores.length
      };
    }

    // Format result
    const result = {
      evaluationType: 'email-comparison',
      evaluatorType: 'email-llm',
      emailCount: comparison.emails.length,
      emails: comparison.emails,
      summary: comparison.summary,
      crossLearning: comparison.crossLearning || [],
      optimizationOpportunities: comparison.optimizationOpportunities || [],
      evaluationTime: Date.now() - startTime
    };

    // Track with Langfuse if enabled (reusing blog tracking for now)
    if (!options.noTracking) {
      const langfuseResult = await trackZinsserComparison(result.emails);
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

export default evaluateEmailLLM;