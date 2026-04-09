/**
 * Ad Copy LLM Prompt Template
 *
 * Structures evaluation prompts based on proven copywriting frameworks
 * AIDA, PAS, 4Cs for AI-powered advertising copy analysis
 */

import { loadSystemPrompt } from '../../prompts/prompt-loader.mjs';

/**
 * Generate system prompt for ad copy evaluation
 * @param {string} version - Prompt version to load (default: v1)
 */
export function getSystemPrompt(version = 'v1') {
  return loadSystemPrompt(version, 'ad-copy');
}

/**
 * Generate evaluation prompt for ad copy content
 */
export function getEvaluationPrompt(content, metadata = {}) {
  const { wordCount = 0, fileName = 'ad-copy', platform = 'facebook' } = metadata;

  return `Evaluate the following advertising copy according to proven copywriting frameworks and performance metrics.

Content Information:
- File: ${fileName}
- Word Count: ${wordCount}
- Target Platform: ${platform}

AD COPY TO EVALUATE:
${content}

INSTRUCTIONS:
1. Read the entire ad copy carefully
2. Identify which framework it follows (AIDA, PAS, 4Cs, or hybrid)
3. Evaluate each principle on a 1-10 scale with specific examples
4. Predict performance metrics (CTR, CVR) based on industry benchmarks
5. Provide platform-specific optimization suggestions

Return your evaluation as JSON in this exact format:
{
  "overallScore": <0-100 weighted average>,
  "interpretation": {
    "grade": "<A+, A, B, C, D, or F>",
    "message": "<brief overall assessment>"
  },
  "framework": {
    "detected": "<AIDA|PAS|4Cs|Hybrid|None>",
    "confidence": <1-100>,
    "compliance": "<detailed analysis of framework adherence>"
  },
  "principles": {
    "framework_compliance": {
      "score": <1-10>,
      "analysis": "<specific analysis with examples>",
      "examples": ["<quote from ad>", "<another quote>"]
    },
    "headline_strength": {
      "score": <1-10>,
      "analysis": "<headline effectiveness analysis>",
      "examples": ["<headline text>"],
      "factors": ["<strength factors>"]
    },
    "value_proposition_clarity": {
      "score": <1-10>,
      "analysis": "<value proposition analysis>",
      "examples": ["<value proposition quote>"]
    },
    "emotional_triggers": {
      "score": <1-10>,
      "analysis": "<emotional appeal analysis>",
      "examples": ["<emotional trigger examples>"],
      "triggers": ["<trigger types found>"]
    },
    "cta_effectiveness": {
      "score": <1-10>,
      "analysis": "<call-to-action analysis>",
      "examples": ["<CTA text>"],
      "type": "<strong|medium|weak>"
    },
    "platform_optimization": {
      "score": <1-10>,
      "analysis": "<platform-specific optimization>",
      "examples": ["<platform-specific elements>"]
    }
  },
  "performance_prediction": {
    "ctr_estimate": {
      "value": <0-20>,
      "confidence": "<high|medium|low>",
      "reasoning": "<explanation of CTR prediction>",
      "benchmark": "<industry comparison>"
    },
    "cvr_estimate": {
      "value": <0-15>,
      "confidence": "<high|medium|low>",
      "reasoning": "<explanation of CVR prediction>",
      "factors": ["<conversion factors>"]
    },
    "engagement_score": <1-10>,
    "virality_potential": "<high|medium|low>"
  },
  "platform_analysis": {
    "current_platform": "${platform}",
    "optimization_score": <1-10>,
    "platform_fit": "<excellent|good|fair|poor>",
    "alternative_platforms": ["<better suited platforms>"],
    "format_suggestions": ["<recommended ad formats>"]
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
  "exemplary_elements": [
    "<well-crafted element from the ad>"
  ],
  "problematic_elements": [
    "<element that needs improvement>"
  ],
  "competitive_analysis": {
    "differentiation": "<how well it stands out>",
    "market_position": "<premium|value|budget|luxury>",
    "target_audience_fit": "<excellent|good|fair|poor>"
  },
  "a_b_test_suggestions": [
    {
      "element": "<element to test>",
      "variation": "<suggested variation>",
      "hypothesis": "<expected outcome>"
    }
  ]
}`;
}

/**
 * Generate comparison prompt for multiple ad copies
 */
export function getComparisonPrompt(adCopies) {
  const adCopiesText = adCopies.map((ad, idx) => {
    const wordCount = ad.content.split(/\s+/).length;
    return `
AD COPY ${idx + 1}: ${ad.file}
Platform: ${ad.platform || 'facebook'}
Word Count: ${wordCount}
---
${ad.content}
---`;
  }).join('\n\n');

  return `Compare and rank the following ${adCopies.length} advertising copies according to copywriting frameworks and predicted performance.

${adCopiesText}

INSTRUCTIONS:
1. Evaluate each ad copy individually using proven frameworks
2. Compare their relative strengths and weaknesses
3. Rank them from best to worst based on predicted conversion potential
4. Identify what makes the best ad superior
5. Suggest how weaker ads could learn from the best

Return your comparison as JSON in this exact format:
{
  "ads": [
    {
      "file": "<filename>",
      "score": <0-100>,
      "rank": <1 to n>,
      "interpretation": {
        "grade": "<A+, A, B, C, D, or F>",
        "message": "<brief assessment>"
      },
      "framework": {
        "detected": "<framework>",
        "confidence": <1-100>
      },
      "principles": {
        "framework_compliance": <1-10>,
        "headline_strength": <1-10>,
        "value_proposition_clarity": <1-10>,
        "emotional_triggers": <1-10>,
        "cta_effectiveness": <1-10>,
        "platform_optimization": <1-10>
      },
      "performance": {
        "predicted_ctr": <0-20>,
        "predicted_cvr": <0-15>,
        "confidence": "<high|medium|low>"
      },
      "standout_strength": "<most notable strength>",
      "critical_weakness": "<most significant weakness>"
    }
  ],
  "summary": {
    "best": {
      "file": "<filename>",
      "score": <score>,
      "why_best": "<explanation of superiority>",
      "key_learnings": ["<lesson from best ad>"],
      "success_factors": ["<what makes it work>"]
    },
    "worst": {
      "file": "<filename>",
      "score": <score>,
      "improvement_priority": "<most important improvement>",
      "quick_wins": ["<easy improvements>"],
      "fundamental_issues": ["<major problems>"]
    },
    "average_score": <average of all scores>,
    "common_strengths": ["<strength across ads>"],
    "common_weaknesses": ["<weakness across ads>"],
    "industry_benchmark": "<how this batch compares to typical ads>",
    "performance_spread": "<analysis of score variation>"
  },
  "cross_learning": [
    {
      "from": "<filename>",
      "to": "<filename>",
      "lesson": "<what the second can learn from the first>",
      "specific_element": "<exact element to copy>"
    }
  ],
  "optimization_opportunities": [
    "<opportunity across all ads>",
    "<another opportunity>"
  ],
  "market_insights": {
    "trends_identified": ["<copywriting trends>"],
    "framework_effectiveness": "<which frameworks performed best>",
    "platform_considerations": "<platform-specific insights>"
  },
  "testing_recommendations": [
    {
      "hypothesis": "<testing hypothesis>",
      "test_elements": ["<elements to test>"],
      "success_metrics": ["<how to measure>"]
    }
  ]
}`;
}

/**
 * Calculate weighted overall score from principle scores
 */
export function calculateWeightedScore(principles) {
  const weights = {
    framework_compliance: 0.20,
    headline_strength: 0.20,
    value_proposition_clarity: 0.15,
    emotional_triggers: 0.15,
    cta_effectiveness: 0.15,
    platform_optimization: 0.15
  };

  let weightedSum = 0;
  for (const [principle, data] of Object.entries(principles)) {
    const score = typeof data === 'number' ? data : data.score;
    if (weights[principle]) {
      weightedSum += score * weights[principle];
    }
  }

  return Math.round(weightedSum * 10); // Convert 1-10 to 0-100
}

/**
 * Get grade interpretation for score
 */
export function getGradeInterpretation(score) {
  if (score >= 95) return { grade: 'A+', message: 'Exceptional ad copy that exemplifies proven frameworks with high conversion potential' };
  if (score >= 90) return { grade: 'A', message: 'Excellent ad copy with strong framework compliance and performance indicators' };
  if (score >= 85) return { grade: 'B+', message: 'Very good ad copy with solid persuasion elements' };
  if (score >= 80) return { grade: 'B', message: 'Good ad copy with decent conversion potential' };
  if (score >= 75) return { grade: 'C+', message: 'Above average ad copy with room for optimization' };
  if (score >= 70) return { grade: 'C', message: 'Average ad copy that meets basic requirements' };
  if (score >= 65) return { grade: 'D+', message: 'Below average ad copy with significant issues' };
  if (score >= 60) return { grade: 'D', message: 'Poor ad copy that needs substantial revision' };
  return { grade: 'F', message: 'Failing to meet basic advertising standards' };
}

/**
 * Generate platform-specific evaluation prompt
 */
export function getPlatformOptimizationPrompt(content, platform) {
  const platformGuidelines = {
    facebook: {
      best_practices: [
        'Visual hierarchy for mobile scrolling',
        'Short, punchy headlines under 25 characters',
        'Clear value proposition in first line',
        'Strong visual call-to-action',
        'Social proof and engagement elements'
      ],
      character_limits: 'Primary text: 125 characters optimal, Headlines: 25 characters, Description: 30 characters',
      formats: ['Single image', 'Carousel', 'Video', 'Collection', 'Instant Experience']
    },
    google: {
      best_practices: [
        'Keyword relevance in headline',
        'Ad extensions utilization',
        'Landing page alignment',
        'Search intent matching',
        'Quality score optimization'
      ],
      character_limits: 'Headlines: 30 characters each (3 max), Descriptions: 90 characters each (2 max)',
      formats: ['Responsive search ads', 'Expanded text ads', 'Call ads', 'Shopping ads']
    },
    instagram: {
      best_practices: [
        'Visual-first approach',
        'Story-style casual tone',
        'Hashtag optimization',
        'Influencer-style authenticity',
        'Mobile-optimized viewing'
      ],
      character_limits: 'Caption: 2200 characters, Stories text: minimal',
      formats: ['Feed posts', 'Stories', 'Reels', 'IGTV', 'Shopping tags']
    },
    linkedin: {
      best_practices: [
        'Professional tone and language',
        'B2B value proposition focus',
        'Industry-specific terminology',
        'Decision-maker targeting',
        'Thought leadership positioning'
      ],
      character_limits: 'Sponsored content: 150 characters intro text, Headlines: 150 characters',
      formats: ['Sponsored content', 'Message ads', 'Dynamic ads', 'Text ads']
    }
  };

  const guidelines = platformGuidelines[platform.toLowerCase()] || platformGuidelines.facebook;

  return `
PLATFORM-SPECIFIC ANALYSIS FOR ${platform.toUpperCase()}:

Best Practices for ${platform}:
${guidelines.best_practices.map(p => `• ${p}`).join('\n')}

Character Limits:
${guidelines.character_limits}

Available Formats:
${guidelines.formats.join(', ')}

Analyze how well this ad copy is optimized for ${platform} and provide specific recommendations.
`;
}