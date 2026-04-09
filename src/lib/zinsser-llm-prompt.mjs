/**
 * Zinsser LLM Prompt Template
 *
 * Structures evaluation prompts based on William Zinsser's writing principles
 * from "On Writing Well" for AI-powered content analysis
 */

import { loadSystemPrompt } from '../../prompts/prompt-loader.mjs';

/**
 * Generate system prompt for Zinsser evaluation
 * @param {string} version - Prompt version to load (default: v1)
 */
export function getSystemPrompt(version = 'v1') {
  return loadSystemPrompt(version);
}

/**
 * Generate evaluation prompt for content
 */
export function getEvaluationPrompt(content, metadata = {}) {
  const { wordCount = 0, fileName = 'content' } = metadata;

  return `Evaluate the following content according to Zinsser's writing principles.

Content Information:
- File: ${fileName}
- Word Count: ${wordCount}

CONTENT TO EVALUATE:
${content}

INSTRUCTIONS:
1. Read the entire piece carefully
2. Evaluate each principle on a 1-10 scale
3. Provide specific examples from the text to support your scores
4. Identify the most significant strengths and weaknesses
5. Suggest concrete improvements based on Zinsser's teachings

Return your evaluation as JSON in this exact format:
{
  "overallScore": <0-100 weighted average>,
  "interpretation": {
    "grade": "<A+, A, B, C, D, or F>",
    "message": "<brief overall assessment>"
  },
  "principles": {
    "clarity_simplicity": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from text>", "<another quote>"]
    },
    "clutter_elimination": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from text>", "<another quote>"]
    },
    "audience_awareness": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from text>", "<another quote>"]
    },
    "voice_style": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from text>", "<another quote>"]
    },
    "structure_organization": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from text>", "<another quote>"]
    },
    "precision_word_choice": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from text>", "<another quote>"]
    }
  },
  "strengths": [
    "<specific strength with example>",
    "<another strength>"
  ],
  "weaknesses": [
    "<specific weakness with example>",
    "<another weakness>"
  ],
  "suggestions": [
    "<actionable improvement suggestion>",
    "<another suggestion>",
    "<third suggestion>"
  ],
  "exemplaryParagraphs": [
    "<well-written paragraph from the text>"
  ],
  "problematicParagraphs": [
    "<paragraph that needs improvement>"
  ]
}`;
}

/**
 * Generate comparison prompt for multiple pieces
 */
export function getComparisonPrompt(articles) {
  const articlesText = articles.map((article, idx) => {
    const wordCount = article.content.split(/\s+/).length;
    return `
ARTICLE ${idx + 1}: ${article.file}
Word Count: ${wordCount}
---
${article.content}
---`;
  }).join('\n\n');

  return `Compare and rank the following ${articles.length} articles according to Zinsser's writing principles.

${articlesText}

INSTRUCTIONS:
1. Evaluate each article individually using Zinsser's six principles
2. Compare their relative strengths and weaknesses
3. Rank them from best to worst based on overall writing quality
4. Identify what makes the best article superior
5. Suggest how the weakest article could learn from the best

Return your comparison as JSON in this exact format:
{
  "articles": [
    {
      "file": "<filename>",
      "score": <0-100>,
      "rank": <1 to n>,
      "interpretation": {
        "grade": "<A+, A, B, C, D, or F>",
        "message": "<brief assessment>"
      },
      "principles": {
        "clarity_simplicity": <1-10>,
        "clutter_elimination": <1-10>,
        "audience_awareness": <1-10>,
        "voice_style": <1-10>,
        "structure_organization": <1-10>,
        "precision_word_choice": <1-10>
      },
      "standoutStrength": "<most notable strength>",
      "criticalWeakness": "<most significant weakness>"
    }
  ],
  "summary": {
    "best": {
      "file": "<filename>",
      "score": <score>,
      "whyBest": "<explanation of superiority>"
    },
    "worst": {
      "file": "<filename>",
      "score": <score>,
      "improvementPriority": "<most important improvement>"
    },
    "averageScore": <average of all scores>,
    "commonStrengths": ["<strength across articles>"],
    "commonWeaknesses": ["<weakness across articles>"]
  },
  "crossLearning": [
    {
      "from": "<filename>",
      "to": "<filename>",
      "lesson": "<what the second can learn from the first>"
    }
  ]
}`;
}

/**
 * Calculate weighted overall score from principle scores
 */
export function calculateWeightedScore(principles) {
  const weights = {
    clarity_simplicity: 0.20,
    clutter_elimination: 0.20,
    audience_awareness: 0.15,
    voice_style: 0.15,
    structure_organization: 0.15,
    precision_word_choice: 0.15
  };

  let weightedSum = 0;
  for (const [principle, data] of Object.entries(principles)) {
    const score = typeof data === 'number' ? data : data.score;
    weightedSum += score * weights[principle];
  }

  return Math.round(weightedSum * 10); // Convert 1-10 to 0-100
}

/**
 * Get grade interpretation for score
 */
export function getGradeInterpretation(score) {
  if (score >= 95) return { grade: 'A+', message: 'Exceptional writing that exemplifies Zinsser\'s principles' };
  if (score >= 90) return { grade: 'A', message: 'Excellent writing with mastery of key principles' };
  if (score >= 85) return { grade: 'B+', message: 'Very good writing with strong command of principles' };
  if (score >= 80) return { grade: 'B', message: 'Good writing with solid application of principles' };
  if (score >= 75) return { grade: 'C+', message: 'Above average writing with room for improvement' };
  if (score >= 70) return { grade: 'C', message: 'Average writing that meets basic standards' };
  if (score >= 65) return { grade: 'D+', message: 'Below average writing with significant issues' };
  if (score >= 60) return { grade: 'D', message: 'Poor writing that needs substantial revision' };
  return { grade: 'F', message: 'Failing to meet basic writing standards' };
}