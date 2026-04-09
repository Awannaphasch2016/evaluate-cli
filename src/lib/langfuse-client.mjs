import { Langfuse } from 'langfuse';
import { execSync } from 'node:child_process';

/**
 * Langfuse client for tracking evaluation metrics
 */

let langfuseClient = null;
let credentials = null;

/**
 * Get Langfuse credentials from Doppler
 */
function getCredentials() {
  if (credentials) return credentials;

  try {
    // Get credentials from Doppler
    const secretsOutput = execSync('doppler --project blog --config dev secrets --json', {
      encoding: 'utf-8'
    });

    const secrets = JSON.parse(secretsOutput);

    credentials = {
      publicKey: secrets.LANGFUSE_PUBLIC_KEY,
      secretKey: secrets.LANGFUSE_SECRET_KEY,
      baseUrl: secrets.LANGFUSE_HOST || 'https://cloud.langfuse.com',
      projectId: secrets.LANGFUSE_PROJECT_ID
    };

    return credentials;
  } catch (error) {
    console.warn('Warning: Could not retrieve Langfuse credentials from Doppler');
    console.warn('Metrics will not be tracked to Langfuse');
    return null;
  }
}

/**
 * Initialize Langfuse client
 */
export function initLangfuse() {
  if (langfuseClient) return langfuseClient;

  const creds = getCredentials();
  if (!creds) return null;

  try {
    langfuseClient = new Langfuse({
      publicKey: creds.publicKey,
      secretKey: creds.secretKey,
      host: creds.baseUrl,
      flushAt: 1, // Flush immediately for CLI usage
      flushInterval: 100 // Quick flush for CLI
    });

    return langfuseClient;
  } catch (error) {
    console.warn('Warning: Could not initialize Langfuse client:', error.message);
    return null;
  }
}

/**
 * Track Zinsser analysis to Langfuse
 */
export async function trackZinsserAnalysis(articleFile, zinsserResults) {
  const client = initLangfuse();
  if (!client) return null;

  try {
    // Create a trace for the analysis session
    const trace = client.trace({
      name: 'zinsser-analysis',
      metadata: {
        file: articleFile,
        timestamp: new Date().toISOString(),
        version: '2.0.0',
        evaluator: 'evaluate-cli'
      },
      tags: ['writing-quality', 'zinsser', 'evaluate-cli', 'blog']
    });

    // Create observations for each principle
    const principles = zinsserResults.principles;
    const principleNames = Object.keys(principles);

    for (const principle of principleNames) {
      const data = principles[principle];

      trace.score({
        name: `zinsser-${principle}`,
        value: data.score / 10, // Normalize to 0-1 for Langfuse
        comment: `Weight: ${data.weight}`,
        dataType: 'NUMERIC'
      });

      // Log detailed metrics as event
      trace.event({
        name: `${principle}-details`,
        input: articleFile,
        output: data.details,
        metadata: {
          score: data.score,
          weight: data.weight,
          description: data.description
        }
      });
    }

    // Log overall score
    trace.score({
      name: 'zinsser-overall',
      value: zinsserResults.overallScore / 10, // Normalize to 0-1
      comment: zinsserResults.interpretation.message,
      dataType: 'NUMERIC'
    });

    // Create generation event for the analysis
    const generation = trace.generation({
      name: 'zinsser-quality-evaluation',
      input: {
        file: articleFile,
        evaluationType: 'blog',
        analysisType: 'zinsser-principles'
      },
      output: {
        overallScore: zinsserResults.overallScore,
        interpretation: zinsserResults.interpretation,
        principleScores: Object.fromEntries(
          principleNames.map(p => [p, principles[p].score])
        ),
        suggestions: zinsserResults.suggestions
      },
      metadata: {
        timestamp: new Date().toISOString(),
        evaluator: 'evaluate-cli'
      },
      level: 'DEFAULT',
      statusMessage: 'Evaluation completed successfully'
    });

    // Update generation with completion
    generation.end({
      output: {
        ...generation.output,
        status: 'success'
      }
    });

    // Ensure all events are sent
    await client.flush();

    return {
      traceId: trace.id,
      url: `${credentials.baseUrl}/project/${credentials.projectId}/traces/${trace.id}`
    };
  } catch (error) {
    console.warn('Warning: Could not track to Langfuse:', error.message);
    return null;
  }
}

/**
 * Track comparison of multiple articles
 */
export async function trackZinsserComparison(articles) {
  const client = initLangfuse();
  if (!client) return null;

  try {
    const trace = client.trace({
      name: 'zinsser-comparison',
      metadata: {
        articleCount: articles.length,
        timestamp: new Date().toISOString(),
        evaluator: 'evaluate-cli'
      },
      tags: ['writing-quality', 'comparison', 'evaluate-cli', 'blog']
    });

    // Log each article's scores
    for (const article of articles) {
      trace.event({
        name: `article-scores`,
        input: article.file,
        output: {
          overallScore: article.score,
          interpretation: article.interpretation,
          principles: article.principles,
          rank: article.rank
        }
      });
    }

    // Calculate and log comparison metrics
    const scores = articles.map(a => a.score);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const maxScore = Math.max(...scores);
    const minScore = Math.min(...scores);

    trace.score({
      name: 'comparison-average',
      value: avgScore / 10,
      dataType: 'NUMERIC'
    });

    trace.event({
      name: 'comparison-summary',
      output: {
        average: avgScore,
        highest: maxScore,
        lowest: minScore,
        range: maxScore - minScore,
        articles: articles.map(a => ({
          file: a.file,
          score: a.score,
          rank: a.rank
        }))
      }
    });

    await client.flush();

    return {
      traceId: trace.id,
      url: `${credentials.baseUrl}/project/${credentials.projectId}/traces/${trace.id}`
    };
  } catch (error) {
    console.warn('Warning: Could not track comparison to Langfuse:', error.message);
    return null;
  }
}

/**
 * Shutdown Langfuse client gracefully
 */
export async function shutdownLangfuse() {
  if (langfuseClient) {
    try {
      await langfuseClient.flush();
      await langfuseClient.shutdownAsync();
    } catch (error) {
      // Silent shutdown
    }
    langfuseClient = null;
  }
}