/**
 * Ad Copy Evaluator
 *
 * Rule-based evaluation using proven copywriting frameworks
 * AIDA, PAS, 4Cs analysis with performance predictions
 */

import { calculateAdCopyScore } from '../lib/ad-copy-metrics.mjs';
import { trackZinsserAnalysis, trackZinsserComparison } from '../lib/langfuse-client.mjs';
import { saveEvaluation } from '../lib/database.mjs';
import * as output from '../lib/output.mjs';

/**
 * Evaluate ad copy content using rule-based metrics
 */
export async function evaluateAdCopy(contents, options = {}) {
  // Handle comparison mode
  if (options.compare && contents.length > 1) {
    return compareAdCopies(contents, options);
  }

  // Single ad copy evaluation
  const content = contents[0];
  return evaluateSingleAdCopy(content.content, { ...options, fileName: content.file });
}

/**
 * Evaluate single ad copy with rule-based metrics
 */
async function evaluateSingleAdCopy(content, options = {}) {
  const startTime = Date.now();
  const fileName = options.fileName || 'ad-copy.txt';

  output.progress(`Evaluating ${fileName} with ad copy frameworks`, options);

  try {
    // Calculate ad copy score using rule-based metrics
    const results = calculateAdCopyScore(content, {
      platform: options.platform || 'facebook'
    });

    // Extract metadata
    const wordCount = content.split(/\s+/).length;
    const metadata = {
      wordCount,
      fileName,
      evaluatorType: 'ad-copy',
      platform: options.platform || 'facebook'
    };

    // Structure results
    const evaluation = {
      overallScore: results.overallScore,
      interpretation: {
        grade: results.grade,
        message: getInterpretationMessage(results.overallScore, results.framework)
      },
      framework: {
        detected: results.framework,
        confidence: results.frameworkConfidence
      },
      principles: {
        framework_compliance: {
          score: Math.round(results.scores.framework_compliance / 10),
          analysis: `Framework: ${results.framework} (${results.frameworkConfidence}% confidence)`
        },
        headline_strength: {
          score: Math.round(results.scores.headline_strength / 10),
          analysis: `Headline: "${results.headline.headline}" (${results.headline.wordCount} words)`,
          factors: results.headline.factors
        },
        emotional_triggers: {
          score: Math.round(results.scores.emotional_triggers / 10),
          analysis: `Emotional triggers detected: ${Object.keys(results.emotionalTriggers.triggers).filter(t => results.emotionalTriggers.triggers[t].score > 0).join(', ')}`,
          triggers: results.emotionalTriggers.triggers
        },
        cta_effectiveness: {
          score: Math.round(results.scores.cta_effectiveness / 10),
          analysis: `CTA: "${results.cta.cta}" (${results.cta.type})`,
          type: results.cta.type
        },
        predicted_performance: {
          score: Math.round(results.scores.predicted_performance / 10),
          analysis: `Predicted CTR: ${results.performance.ctr}%, CVR: ${results.performance.cvr}%`,
          metrics: results.performance
        },
        clarity: {
          score: Math.round(results.scores.clarity / 10),
          analysis: `Copy clarity and readability assessment`
        }
      },
      platformOptimization: {
        platform: results.platform,
        predicted_ctr: results.performance.ctr,
        predicted_cvr: results.performance.cvr,
        confidence: results.performance.confidence
      },
      strengths: identifyStrengths(results),
      weaknesses: identifyWeaknesses(results),
      suggestions: results.suggestions,
      evaluationType: 'ad-copy',
      evaluationTime: Date.now() - startTime,
      metadata
    };

    // Track with Langfuse if enabled (reusing blog tracking infrastructure)
    let traceId = null;
    if (!options.noTracking) {
      const langfuseResult = await trackZinsserAnalysis(metadata.fileName, evaluation);
      if (langfuseResult && langfuseResult.traceId) {
        traceId = langfuseResult.traceId;
        evaluation.traceId = traceId;
        evaluation.traceUrl = `https://cloud.langfuse.com/trace/${traceId}`;
      }
    }

    // Save to database if requested
    if (options.saveTrace && traceId) {
      await saveEvaluation({
        contentId: options.contentId,
        traceId: traceId,
        score: evaluation.overallScore,
        evaluationType: 'ad-copy',
        metadata: evaluation
      });
    }

    return evaluation;
  } catch (error) {
    throw new Error(`Ad copy evaluation failed for ${fileName}: ${error.message}`);
  }
}

/**
 * Compare multiple ad copies
 */
async function compareAdCopies(adCopies, options = {}) {
  const startTime = Date.now();

  output.progress(`Comparing ${adCopies.length} ad copies`, options);

  try {
    const results = [];

    // Evaluate each ad copy
    for (const adCopy of adCopies) {
      const result = await evaluateSingleAdCopy(adCopy.content, {
        ...options,
        fileName: adCopy.file,
        noTracking: true // Avoid individual tracking for comparison
      });
      results.push(result);
    }

    // Sort by score and assign ranks
    results.sort((a, b) => b.overallScore - a.overallScore);
    results.forEach((result, idx) => {
      result.rank = idx + 1;
    });

    // Calculate summary statistics
    const scores = results.map(r => r.overallScore);
    const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    const comparison = {
      evaluationType: 'ad-copy-comparison',
      evaluatorType: 'ad-copy',
      adCopyCount: results.length,
      adCopies: results,
      summary: {
        best: {
          file: results[0].metadata.fileName,
          score: results[0].overallScore,
          framework: results[0].framework.detected,
          whyBest: generateWhyBest(results[0])
        },
        worst: {
          file: results[results.length - 1].metadata.fileName,
          score: results[results.length - 1].overallScore,
          improvementPriority: results[results.length - 1].suggestions[0] || 'General optimization needed'
        },
        averageScore: Math.round(averageScore),
        commonStrengths: findCommonStrengths(results),
        commonWeaknesses: findCommonWeaknesses(results)
      },
      crossLearning: generateCrossLearning(results),
      evaluationTime: Date.now() - startTime
    };

    // Track with Langfuse if enabled
    if (!options.noTracking) {
      const langfuseResult = await trackZinsserComparison(comparison.adCopies);
      if (langfuseResult && langfuseResult.traceId) {
        comparison.traceId = langfuseResult.traceId;
        comparison.traceUrl = `https://cloud.langfuse.com/trace/${langfuseResult.traceId}`;
      }
    }

    return comparison;
  } catch (error) {
    throw new Error(`Ad copy comparison failed: ${error.message}`);
  }
}

/**
 * Generate interpretation message based on score and framework
 */
function getInterpretationMessage(score, framework) {
  if (score >= 90) return `Excellent ${framework} implementation with strong conversion potential`;
  if (score >= 80) return `Good ${framework} structure with solid performance indicators`;
  if (score >= 70) return `Average ${framework} execution with room for optimization`;
  if (score >= 60) return `Below average implementation requiring significant improvements`;
  return 'Poor framework compliance and weak conversion elements';
}

/**
 * Identify strengths from evaluation results
 */
function identifyStrengths(results) {
  const strengths = [];

  if (results.headline.score >= 80) {
    strengths.push(`Strong headline with ${results.headline.factors.join(', ').toLowerCase()}`);
  }

  if (results.frameworkConfidence >= 70) {
    strengths.push(`Clear ${results.framework} framework structure`);
  }

  if (results.cta.score >= 80) {
    strengths.push(`Effective call-to-action with ${results.cta.type} persuasion`);
  }

  if (results.emotionalTriggers.overall_score >= 7) {
    const triggers = Object.keys(results.emotionalTriggers.triggers)
      .filter(t => results.emotionalTriggers.triggers[t].score > 0)
      .slice(0, 3);
    strengths.push(`Good use of emotional triggers: ${triggers.join(', ')}`);
  }

  if (results.performance.ctr >= 3.0) {
    strengths.push(`High predicted CTR of ${results.performance.ctr}%`);
  }

  return strengths.length > 0 ? strengths : ['Copy follows basic advertising principles'];
}

/**
 * Identify weaknesses from evaluation results
 */
function identifyWeaknesses(results) {
  const weaknesses = [];

  if (results.headline.score < 60) {
    weaknesses.push('Headline lacks impact and could be more compelling');
  }

  if (results.frameworkConfidence < 50) {
    weaknesses.push('Unclear framework structure - consider following AIDA or PAS more closely');
  }

  if (results.cta.score < 50) {
    weaknesses.push('Weak or missing call-to-action');
  }

  if (results.emotionalTriggers.overall_score < 4) {
    weaknesses.push('Limited emotional appeal and persuasive triggers');
  }

  if (results.performance.ctr < 2.0) {
    weaknesses.push('Low predicted engagement and click-through rate');
  }

  return weaknesses;
}

/**
 * Generate why best explanation for comparison
 */
function generateWhyBest(bestAd) {
  const reasons = [];

  if (bestAd.principles.headline_strength.score >= 8) {
    reasons.push('strong headline');
  }
  if (bestAd.framework.confidence >= 70) {
    reasons.push(`clear ${bestAd.framework.detected} structure`);
  }
  if (bestAd.principles.cta_effectiveness.score >= 8) {
    reasons.push('effective CTA');
  }

  return reasons.length > 0 ?
    `Superior performance due to ${reasons.join(', ')}` :
    'Better overall framework compliance and conversion elements';
}

/**
 * Find common strengths across multiple ads
 */
function findCommonStrengths(results) {
  const strengthCounts = {};

  results.forEach(result => {
    result.strengths.forEach(strength => {
      const key = strength.toLowerCase();
      strengthCounts[key] = (strengthCounts[key] || 0) + 1;
    });
  });

  return Object.entries(strengthCounts)
    .filter(([_, count]) => count >= Math.ceil(results.length / 2))
    .map(([strength, _]) => strength)
    .slice(0, 3);
}

/**
 * Find common weaknesses across multiple ads
 */
function findCommonWeaknesses(results) {
  const weaknessCounts = {};

  results.forEach(result => {
    result.weaknesses.forEach(weakness => {
      const key = weakness.toLowerCase();
      weaknessCounts[key] = (weaknessCounts[key] || 0) + 1;
    });
  });

  return Object.entries(weaknessCounts)
    .filter(([_, count]) => count >= Math.ceil(results.length / 2))
    .map(([weakness, _]) => weakness)
    .slice(0, 3);
}

/**
 * Generate cross-learning suggestions
 */
function generateCrossLearning(results) {
  const crossLearning = [];

  if (results.length >= 2) {
    const best = results[0];
    const others = results.slice(1);

    others.forEach(other => {
      const lessons = [];

      if (best.principles.headline_strength.score > other.principles.headline_strength.score + 1) {
        lessons.push('improve headline impact');
      }
      if (best.principles.cta_effectiveness.score > other.principles.cta_effectiveness.score + 1) {
        lessons.push('strengthen call-to-action');
      }
      if (best.framework.confidence > other.framework.confidence + 20) {
        lessons.push(`adopt ${best.framework.detected} framework structure`);
      }

      if (lessons.length > 0) {
        crossLearning.push({
          from: best.metadata.fileName,
          to: other.metadata.fileName,
          lesson: lessons.join(' and ')
        });
      }
    });
  }

  return crossLearning;
}

export default evaluateAdCopy;