/**
 * Hormozi LLM Prompt Template
 *
 * Structures evaluation prompts based on Alex Hormozi's cold email principles
 * for AI-powered email copywriting analysis
 */

import { loadSystemPrompt } from '../../prompts/prompt-loader.mjs';

/**
 * Generate system prompt for Hormozi email evaluation
 * @param {string} version - Prompt version to load (default: v1)
 */
export function getSystemPrompt(version = 'v1') {
  return loadSystemPrompt(version, 'email');
}

/**
 * Generate evaluation prompt for email content
 */
export function getEvaluationPrompt(content, metadata = {}) {
  const { wordCount = 0, fileName = 'email' } = metadata;

  return `Evaluate the following email according to Alex Hormozi's cold email principles.

Content Information:
- File: ${fileName}
- Word Count: ${wordCount}

EMAIL TO EVALUATE:
${content}

INSTRUCTIONS:
1. Read the entire email carefully
2. Evaluate each principle on a 1-10 scale
3. Provide specific examples from the email to support your scores
4. Assess deliverability and response likelihood
5. Suggest concrete improvements based on Hormozi's teachings

Return your evaluation as JSON in this exact format:
{
  "overallScore": <0-100 weighted average>,
  "interpretation": {
    "grade": "<A+, A, B, C, D, or F>",
    "message": "<brief overall assessment>"
  },
  "principles": {
    "value_first_approach": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from email>", "<another quote>"]
    },
    "personalization_research": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from email>", "<another quote>"]
    },
    "clarity_simplicity": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from email>", "<another quote>"]
    },
    "offer_quality": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from email>", "<another quote>"]
    },
    "psychological_triggers": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from email>", "<another quote>"]
    },
    "anti_spam_optimization": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from email>", "<another quote>"]
    }
  },
  "deliverability": {
    "prediction": "<high/medium/low>",
    "reasoning": "<explanation of deliverability assessment>",
    "risks": ["<potential spam trigger>", "<another risk>"]
  },
  "response_likelihood": {
    "prediction": "<high/medium/low>",
    "reasoning": "<explanation of response likelihood>",
    "conversion_factors": ["<positive factor>", "<another factor>"]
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
  "exemplaryElements": [
    "<well-crafted element from the email>"
  ],
  "problematicElements": [
    "<element that needs improvement>"
  ],
  "hormozi_score": <0-100>
}`;
}

/**
 * Generate comparison prompt for multiple emails
 */
export function getComparisonPrompt(emails) {
  const emailsText = emails.map((email, idx) => {
    const wordCount = email.content.split(/\s+/).length;
    return `
EMAIL ${idx + 1}: ${email.file}
Word Count: ${wordCount}
---
${email.content}
---`;
  }).join('\n\n');

  return `Compare and rank the following ${emails.length} cold emails according to Alex Hormozi's principles.

${emailsText}

INSTRUCTIONS:
1. Evaluate each email individually using Hormozi's six principles
2. Compare their relative strengths and weaknesses
3. Rank them from best to worst based on cold email effectiveness
4. Identify what makes the best email superior
5. Suggest how the weakest email could learn from the best

Return your comparison as JSON in this exact format:
{
  "emails": [
    {
      "file": "<filename>",
      "score": <0-100>,
      "rank": <1 to n>,
      "interpretation": {
        "grade": "<A+, A, B, C, D, or F>",
        "message": "<brief assessment>"
      },
      "principles": {
        "value_first_approach": <1-10>,
        "personalization_research": <1-10>,
        "clarity_simplicity": <1-10>,
        "offer_quality": <1-10>,
        "psychological_triggers": <1-10>,
        "anti_spam_optimization": <1-10>
      },
      "deliverability": "<high/medium/low>",
      "response_likelihood": "<high/medium/low>",
      "standoutStrength": "<most notable strength>",
      "criticalWeakness": "<most significant weakness>"
    }
  ],
  "summary": {
    "best": {
      "file": "<filename>",
      "score": <score>,
      "whyBest": "<explanation of superiority>",
      "keyLearnings": ["<lesson from best email>"]
    },
    "worst": {
      "file": "<filename>",
      "score": <score>,
      "improvementPriority": "<most important improvement>",
      "quickWins": ["<easy improvement>"]
    },
    "averageScore": <average of all scores>,
    "commonStrengths": ["<strength across emails>"],
    "commonWeaknesses": ["<weakness across emails>"],
    "industryBenchmark": "<how this batch compares to typical cold emails>"
  },
  "crossLearning": [
    {
      "from": "<filename>",
      "to": "<filename>",
      "lesson": "<what the second can learn from the first>"
    }
  ],
  "optimizationOpportunities": [
    "<opportunity across all emails>",
    "<another opportunity>"
  ]
}`;
}

/**
 * Calculate weighted overall score from principle scores
 */
export function calculateWeightedScore(principles) {
  const weights = {
    value_first_approach: 0.25,
    personalization_research: 0.20,
    clarity_simplicity: 0.20,
    offer_quality: 0.15,
    psychological_triggers: 0.10,
    anti_spam_optimization: 0.10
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
  if (score >= 95) return { grade: 'A+', message: 'Exceptional cold email that exemplifies Hormozi\'s principles' };
  if (score >= 90) return { grade: 'A', message: 'Excellent email with mastery of cold outreach principles' };
  if (score >= 85) return { grade: 'B+', message: 'Very good email with strong command of principles' };
  if (score >= 80) return { grade: 'B', message: 'Good email with solid application of principles' };
  if (score >= 75) return { grade: 'C+', message: 'Above average email with room for improvement' };
  if (score >= 70) return { grade: 'C', message: 'Average email that meets basic standards' };
  if (score >= 65) return { grade: 'D+', message: 'Below average email with significant issues' };
  if (score >= 60) return { grade: 'D', message: 'Poor email that needs substantial revision' };
  return { grade: 'F', message: 'Failing to meet basic cold email standards' };
}