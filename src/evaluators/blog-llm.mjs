/**
 * Blog LLM Evaluator
 *
 * LLM-powered evaluation using Zinsser's writing principles
 * Provides AI-based contextual analysis as alternative to rule-based metrics
 */

import { callOpenRouter, isOpenRouterConfigured } from '../lib/openrouter-client.mjs';
import {
  getSystemPrompt,
  getEvaluationPrompt,
  getComparisonPrompt,
  calculateWeightedScore,
  getGradeInterpretation
} from '../lib/zinsser-llm-prompt.mjs';
import { trackZinsserAnalysis, trackZinsserComparison } from '../lib/langfuse-client.mjs';
import { saveEvaluation } from '../lib/database.mjs';

/**
 * Evaluate blog content using LLM
 */
export async function evaluateBlogLLM(contents, options = {}) {
  // Check if OpenRouter is configured
  if (!isOpenRouterConfigured()) {
    throw new Error('OpenRouter API not configured. Please set up OPENROUTER_API_KEY in Doppler.');
  }

  // Handle comparison mode
  if (options.compare && contents.length > 1) {
    return evaluateMultipleLLM(contents, options);
  }

  // Single article evaluation
  const content = contents[0];
  return evaluateSingleLLM(content.content, { ...options, fileName: content.file });
}

/**
 * Evaluate single blog post with LLM
 */
async function evaluateSingleLLM(content, options = {}) {
  const startTime = Date.now();

  // Extract metadata
  const wordCount = content.split(/\s+/).length;
  const metadata = {
    wordCount,
    fileName: options.fileName || 'content.md',
    evaluatorType: 'blog-llm'
  };

  // Will track with Langfuse after evaluation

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
          clarity_simplicity: { score: 7, analysis: 'Unable to parse LLM response' },
          clutter_elimination: { score: 7, analysis: 'Unable to parse LLM response' },
          audience_awareness: { score: 7, analysis: 'Unable to parse LLM response' },
          voice_style: { score: 7, analysis: 'Unable to parse LLM response' },
          structure_organization: { score: 7, analysis: 'Unable to parse LLM response' },
          precision_word_choice: { score: 7, analysis: 'Unable to parse LLM response' }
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
      evaluationType: 'blog-llm',
      evaluationTime: Date.now() - startTime,
      metadata
    };

    // Track with Langfuse if enabled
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
        evaluationType: 'blog-llm',
        metadata: result
      });
    }

    return result;
  } catch (error) {
    throw error;
  }
}

/**
 * Compare multiple blog posts with LLM
 */
async function evaluateMultipleLLM(articles, options = {}) {
  const startTime = Date.now();

  // Will track with Langfuse after evaluation

  try {
    // Prepare articles with content
    const articlesWithContent = articles.map(article => {
      if (typeof article === 'string') {
        return { file: 'article', content: article };
      }
      return article;
    });

    // Generate prompts
    const systemPrompt = getSystemPrompt();
    const comparisonPrompt = getComparisonPrompt(articlesWithContent);

    // Call LLM for comparison
    const llmResult = await callOpenRouter(comparisonPrompt, systemPrompt);

    // Process and validate result
    let comparison;
    if (typeof llmResult === 'object' && llmResult.articles) {
      comparison = llmResult;
    } else {
      // Fallback if LLM doesn't return expected format
      comparison = {
        articles: articlesWithContent.map((article, idx) => ({
          file: article.file,
          score: 70,
          rank: idx + 1,
          interpretation: getGradeInterpretation(70),
          principles: {
            clarity_simplicity: 7,
            clutter_elimination: 7,
            audience_awareness: 7,
            voice_style: 7,
            structure_organization: 7,
            precision_word_choice: 7
          }
        })),
        summary: {
          best: { file: articlesWithContent[0].file, score: 70 },
          worst: { file: articlesWithContent[articlesWithContent.length - 1].file, score: 70 },
          averageScore: 70
        }
      };
    }

    // Ensure all articles have proper scores and interpretations
    comparison.articles = comparison.articles.map(article => {
      if (!article.score && article.principles) {
        article.score = calculateWeightedScore(article.principles);
      }
      if (!article.interpretation) {
        article.interpretation = getGradeInterpretation(article.score);
      }
      return article;
    });

    // Sort by score and assign ranks
    comparison.articles.sort((a, b) => b.score - a.score);
    comparison.articles.forEach((article, idx) => {
      article.rank = idx + 1;
    });

    // Update summary
    if (!comparison.summary || !comparison.summary.averageScore) {
      const scores = comparison.articles.map(a => a.score);
      comparison.summary = {
        ...comparison.summary,
        best: comparison.articles[0],
        worst: comparison.articles[comparison.articles.length - 1],
        averageScore: scores.reduce((a, b) => a + b, 0) / scores.length
      };
    }

    // Format result
    const result = {
      evaluationType: 'blog-comparison',
      evaluatorType: 'blog-llm',
      articleCount: comparison.articles.length,
      articles: comparison.articles,
      summary: comparison.summary,
      crossLearning: comparison.crossLearning || [],
      evaluationTime: Date.now() - startTime
    };

    // Track with Langfuse if enabled
    if (!options.noTracking) {
      const langfuseResult = await trackZinsserComparison(result.articles);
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

export default evaluateBlogLLM;