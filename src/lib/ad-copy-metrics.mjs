/**
 * Ad Copy Metrics
 *
 * Rule-based evaluation using proven copywriting frameworks
 * AIDA, PAS, 4Cs, and performance prediction metrics
 */

// Framework detection patterns
const FRAMEWORK_PATTERNS = {
  AIDA: {
    attention: [
      /^[^.!?]*[!?]/,  // Starts with exclamation or question
      /🚀|⚡|🔥|💡|⭐/,   // Attention-grabbing emojis
      /\b(wow|amazing|incredible|shocking|breakthrough|discover|secret|revealed)\b/i,
      /\b\d+[%x]\s*(more|less|faster|better|off)\b/i  // Numbers with improvement
    ],
    interest: [
      /\b(because|research shows|studies prove|data reveals)\b/i,
      /\b(here's how|here's why|find out|learn)\b/i,
      /\b(benefits?|advantages?|features?)\b/i
    ],
    desire: [
      /\b(imagine|picture this|what if|you could)\b/i,
      /\b(save|earn|gain|lose|transform|improve)\b/i,
      /\$\d+|\d+%\s*(off|discount|savings?)/,
      /\b(guaranteed?|promise|results?)\b/i
    ],
    action: [
      /\b(click|buy|order|get|start|join|sign up|download|try)\b/i,
      /\b(now|today|immediately|act fast|limited time)\b/i,
      /→|➤|👉/,  // Arrow indicators
      /\b(call to action|cta)\b/i
    ]
  },

  PAS: {
    problem: [
      /\b(problem|issue|struggle|challenge|difficulty|pain)\b/i,
      /\b(tired of|frustrated with|sick of|hate|annoying)\b/i,
      /\b(why|what's wrong|issue|trouble)\b/i,
      /are you\s+/i
    ],
    agitate: [
      /\b(worse|terrible|awful|disaster|nightmare|costly|expensive)\b/i,
      /\b(losing|wasting|missing out|behind|failing)\b/i,
      /\b(but|however|unfortunately|sadly|tragically)\b/i
    ],
    solution: [
      /\b(solution|answer|fix|cure|remedy|solve)\b/i,
      /\b(introducing|presenting|here's|now|finally)\b/i,
      /\b(easy|simple|proven|effective|guaranteed)\b/i
    ]
  }
};

// Emotional trigger patterns
const EMOTIONAL_TRIGGERS = {
  urgency: [
    /\b(now|today|immediately|urgent|hurry|quick|fast)\b/i,
    /\b(limited time|expires|deadline|last chance|final)\b/i,
    /\b(act (now|fast|today)|don't wait|time is running out)\b/i
  ],
  scarcity: [
    /\b(limited|exclusive|only \d+|last \d+|few remaining)\b/i,
    /\b(while supplies last|limited quantity|exclusive offer)\b/i,
    /\b(members only|invitation only|select few)\b/i
  ],
  social_proof: [
    /\b\d+[k+]?\s*(customers?|users?|people|clients?)\b/i,
    /\b(testimonial|review|rated|stars?|trusted by)\b/i,
    /\b(others are|join thousands|proven by)\b/i
  ],
  fear: [
    /\b(don't miss|avoid|prevent|protect|secure|safe)\b/i,
    /\b(risk|danger|threat|mistake|regret|lose)\b/i,
    /\b(what if|before it's too late|don't let)\b/i
  ],
  curiosity: [
    /\b(secret|hidden|revealed|discover|find out|learn)\b/i,
    /\b(how to|why|what|which|when|where)\b/i,
    /\?\s*$/m  // Ends with question
  ]
};

// CTA effectiveness patterns
const CTA_PATTERNS = {
  strong: [
    /\b(get|start|try|download|claim|grab|secure)\s+[^.!?]*\b(now|today|free|instantly)\b/i,
    /→\s*\w+/,  // Arrow with action word
    /click here to \w+/i
  ],
  medium: [
    /\b(learn more|find out|see how|discover|explore)\b/i,
    /\b(sign up|join|subscribe|register)\b/i
  ],
  weak: [
    /\b(click here|read more|continue|next)\b/i,
    /\bmore info\b/i
  ]
};

/**
 * Detect which copywriting framework an ad follows
 */
export function detectFramework(text) {
  const scores = {};

  for (const [framework, patterns] of Object.entries(FRAMEWORK_PATTERNS)) {
    let totalMatches = 0;
    let elementCount = 0;

    for (const [element, elementPatterns] of Object.entries(patterns)) {
      let elementMatches = 0;
      for (const pattern of elementPatterns) {
        if (pattern.test(text)) {
          elementMatches++;
        }
      }
      if (elementMatches > 0) {
        totalMatches += elementMatches;
        elementCount++;
      }
    }

    scores[framework] = {
      score: totalMatches,
      elements: elementCount,
      coverage: elementCount / Object.keys(patterns).length
    };
  }

  // Find the framework with highest coverage and score
  const bestFramework = Object.entries(scores)
    .sort((a, b) => (b[1].coverage * 10 + b[1].score) - (a[1].coverage * 10 + a[1].score))[0];

  return {
    detected: bestFramework[0],
    confidence: Math.min(100, Math.round(bestFramework[1].coverage * 100 + bestFramework[1].score * 5)),
    all_scores: scores
  };
}

/**
 * Analyze headline strength
 */
export function analyzeHeadline(text) {
  const lines = text.trim().split('\n');
  const headline = lines[0];

  let score = 0;
  const factors = [];

  // Length check (optimal 6-12 words)
  const wordCount = headline.split(/\s+/).length;
  if (wordCount >= 6 && wordCount <= 12) {
    score += 20;
    factors.push('Optimal length');
  } else if (wordCount < 6) {
    score += 10;
    factors.push('Could be longer');
  } else {
    score += 5;
    factors.push('Might be too long');
  }

  // Emotional hook
  if (/[!?]/.test(headline)) {
    score += 15;
    factors.push('Emotional punctuation');
  }

  // Numbers
  if (/\d+/.test(headline)) {
    score += 15;
    factors.push('Contains numbers');
  }

  // Power words
  const powerWords = /\b(free|new|proven|guaranteed|instant|secret|discover|amazing|ultimate|exclusive)\b/i;
  if (powerWords.test(headline)) {
    score += 20;
    factors.push('Contains power words');
  }

  // Benefit focus
  const benefitWords = /\b(save|earn|gain|lose|improve|boost|increase|reduce|transform)\b/i;
  if (benefitWords.test(headline)) {
    score += 20;
    factors.push('Benefit-focused');
  }

  // Curiosity gap
  if (/\b(how|why|what|secret|revealed|discover)\b/i.test(headline)) {
    score += 10;
    factors.push('Creates curiosity');
  }

  return {
    score: Math.min(100, score),
    headline,
    factors,
    wordCount
  };
}

/**
 * Analyze emotional triggers
 */
export function analyzeEmotionalTriggers(text) {
  const triggers = {};
  let totalScore = 0;

  for (const [trigger, patterns] of Object.entries(EMOTIONAL_TRIGGERS)) {
    let matches = 0;
    const examples = [];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        matches++;
        examples.push(match[0]);
      }
    }

    const score = Math.min(10, matches * 2);
    triggers[trigger] = {
      score,
      matches,
      examples: examples.slice(0, 3) // Limit examples
    };
    totalScore += score;
  }

  return {
    overall_score: Math.round(totalScore / Object.keys(EMOTIONAL_TRIGGERS).length),
    triggers
  };
}

/**
 * Analyze CTA effectiveness
 */
export function analyzeCTA(text) {
  const lines = text.split('\n');
  let ctaLine = '';
  let ctaScore = 0;
  let ctaType = 'none';

  // Find likely CTA (usually last line or one with action words)
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (line && (/\b(click|get|start|try|buy|order|join|sign up|download)\b/i.test(line) || /→|➤|👉/.test(line))) {
      ctaLine = line;
      break;
    }
  }

  if (!ctaLine) {
    // Check all lines if no obvious CTA found
    for (const line of lines) {
      if (/\b(learn more|find out|discover)\b/i.test(line)) {
        ctaLine = line;
        break;
      }
    }
  }

  // Score the CTA
  if (ctaLine) {
    for (const [type, patterns] of Object.entries(CTA_PATTERNS)) {
      for (const pattern of patterns) {
        if (pattern.test(ctaLine)) {
          switch (type) {
            case 'strong': ctaScore = 85; ctaType = 'strong'; break;
            case 'medium': ctaScore = 60; ctaType = 'medium'; break;
            case 'weak': ctaScore = 30; ctaType = 'weak'; break;
          }
          break;
        }
      }
      if (ctaScore > 0) break;
    }
  }

  // Additional CTA quality factors
  if (ctaLine) {
    if (/\b(free|now|today|instantly)\b/i.test(ctaLine)) {
      ctaScore += 10;
    }
    if (/→|➤|👉/.test(ctaLine)) {
      ctaScore += 5;
    }
  }

  return {
    score: Math.min(100, ctaScore),
    cta: ctaLine || 'No clear CTA found',
    type: ctaType
  };
}

/**
 * Predict performance metrics based on copy analysis
 */
export function predictPerformance(text, platform = 'facebook') {
  const framework = detectFramework(text);
  const headline = analyzeHeadline(text);
  const emotions = analyzeEmotionalTriggers(text);
  const cta = analyzeCTA(text);

  // Base CTR prediction
  let baseCTR = 1.5; // Conservative baseline

  // Headline impact on CTR
  if (headline.score >= 80) baseCTR += 0.8;
  else if (headline.score >= 60) baseCTR += 0.4;
  else if (headline.score >= 40) baseCTR += 0.2;

  // Framework impact
  if (framework.confidence >= 70) {
    if (framework.detected === 'AIDA') baseCTR += 0.3;
    else if (framework.detected === 'PAS') baseCTR += 0.5;
  }

  // Emotional triggers impact
  if (emotions.overall_score >= 7) baseCTR += 0.4;
  else if (emotions.overall_score >= 5) baseCTR += 0.2;

  // Platform adjustments
  const platformMultipliers = {
    facebook: 1.0,
    instagram: 1.1,
    google: 0.8,
    linkedin: 0.6
  };

  const predictedCTR = baseCTR * (platformMultipliers[platform] || 1.0);

  // CVR prediction based on value proposition and CTA
  let baseCVR = 2.0;
  if (cta.score >= 80) baseCVR += 1.0;
  else if (cta.score >= 60) baseCVR += 0.5;

  if (/\b(guarantee|money back|risk free|proven)\b/i.test(text)) {
    baseCVR += 0.5;
  }

  const predictedCVR = Math.min(15, baseCVR);

  return {
    ctr: Math.round(predictedCTR * 10) / 10,
    cvr: Math.round(predictedCVR * 10) / 10,
    confidence: Math.round((framework.confidence + headline.score + emotions.overall_score + cta.score) / 4)
  };
}

/**
 * Calculate overall ad copy score
 */
export function calculateAdCopyScore(text, options = {}) {
  const platform = options.platform || 'facebook';

  const framework = detectFramework(text);
  const headline = analyzeHeadline(text);
  const emotions = analyzeEmotionalTriggers(text);
  const cta = analyzeCTA(text);
  const performance = predictPerformance(text, platform);

  // Weighted scoring
  const weights = {
    framework_compliance: 0.20,
    headline_strength: 0.20,
    emotional_triggers: 0.15,
    cta_effectiveness: 0.15,
    predicted_performance: 0.15,
    clarity: 0.15
  };

  // Clarity score (simple heuristic)
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgWordsPerSentence = text.split(/\s+/).length / sentences.length;
  const clarityScore = Math.max(0, 100 - (avgWordsPerSentence - 15) * 2); // Penalize long sentences

  const scores = {
    framework_compliance: framework.confidence,
    headline_strength: headline.score,
    emotional_triggers: emotions.overall_score * 10, // Scale to 100
    cta_effectiveness: cta.score,
    predicted_performance: performance.confidence,
    clarity: Math.min(100, clarityScore)
  };

  const overallScore = Math.round(
    Object.entries(scores).reduce((sum, [key, score]) => sum + (score * weights[key]), 0)
  );

  return {
    overallScore,
    grade: getGrade(overallScore),
    framework: framework.detected,
    frameworkConfidence: framework.confidence,
    headline: headline,
    emotionalTriggers: emotions,
    cta: cta,
    performance: performance,
    scores: scores,
    platform: platform,
    suggestions: generateSuggestions(framework, headline, emotions, cta, scores)
  };
}

/**
 * Get letter grade for score
 */
function getGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

/**
 * Generate improvement suggestions
 */
function generateSuggestions(framework, headline, emotions, cta, scores) {
  const suggestions = [];

  if (headline.score < 70) {
    suggestions.push('Strengthen headline with numbers, power words, or emotional hooks');
  }

  if (emotions.overall_score < 5) {
    suggestions.push('Add more emotional triggers like urgency, scarcity, or social proof');
  }

  if (cta.score < 60) {
    suggestions.push('Create a stronger call-to-action with clear benefits and urgency');
  }

  if (framework.confidence < 60) {
    suggestions.push('Follow a proven framework more closely (AIDA or PAS)');
  }

  if (scores.clarity < 70) {
    suggestions.push('Simplify language and use shorter sentences for better readability');
  }

  return suggestions;
}