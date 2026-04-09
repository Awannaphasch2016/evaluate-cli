// Blog content evaluator using Zinsser principles
import { calculateZinsserScore } from '../lib/zinsser-metrics.mjs';
import { trackZinsserAnalysis, trackZinsserComparison } from '../lib/langfuse-client.mjs';
import * as output from '../lib/output.mjs';

export async function evaluateBlog(contents, options) {
  // Handle comparison mode
  if (options.compare && contents.length > 1) {
    return compareArticles(contents, options);
  }

  // Single article evaluation
  const content = contents[0];
  const text = content.content;
  const filename = content.file;

  output.progress(`Evaluating ${filename} with Zinsser principles`, options);

  try {
    // Calculate Zinsser score
    const results = calculateZinsserScore(text);

    // Track to Langfuse if available
    let traceInfo = null;
    if (!options['no-tracking']) {
      traceInfo = await trackZinsserAnalysis(filename, results);
      if (traceInfo) {
        results.traceId = traceInfo.traceId;
        results.traceUrl = traceInfo.url;
      }
    }

    // Add file info
    results.file = filename;
    results.evaluationType = 'blog';

    return results;
  } catch (error) {
    throw new Error(`Evaluation failed for ${filename}: ${error.message}`);
  }
}

async function compareArticles(contents, options) {
  output.progress(`Comparing ${contents.length} articles`, options);

  const results = [];

  // Evaluate each article
  for (const content of contents) {
    try {
      const score = calculateZinsserScore(content.content);
      results.push({
        file: content.file,
        score: score.overallScore,
        interpretation: score.interpretation,
        principles: score.principles
      });
    } catch (error) {
      output.error(`Failed to evaluate ${content.file}: ${error.message}`, options);
    }
  }

  // Sort by score
  results.sort((a, b) => b.score - a.score);

  // Add rankings
  results.forEach((result, index) => {
    result.rank = index + 1;
  });

  // Track comparison to Langfuse
  let traceInfo = null;
  if (!options['no-tracking']) {
    traceInfo = await trackZinsserComparison(results);
  }

  // Format comparison output
  const comparison = {
    evaluationType: 'blog-comparison',
    articleCount: results.length,
    articles: results,
    summary: {
      best: results[0],
      worst: results[results.length - 1],
      averageScore: results.reduce((sum, r) => sum + r.score, 0) / results.length
    }
  };

  if (traceInfo) {
    comparison.traceId = traceInfo.traceId;
    comparison.traceUrl = traceInfo.url;
  }

  return comparison;
}