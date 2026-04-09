// Zinsser's "On Writing Well" principles implementation
import { syllable } from 'syllable';

// 1. CLARITY & SIMPLICITY
export function analyzeClarity(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.split(/\s+/).filter(w => w.length > 0);

  // Average sentence length (ideal: 15-20 words)
  const avgSentenceLength = words.length / sentences.length;
  const sentenceLengthScore = Math.max(0, 10 - Math.abs(avgSentenceLength - 17.5) * 0.3);

  // Complex words (3+ syllables)
  const complexWords = words.filter(word => syllable(word) >= 3).length;
  const complexityRatio = complexWords / words.length;
  const simplicityScore = Math.max(0, 10 - complexityRatio * 20);

  // Flesch Reading Ease approximation
  const avgSyllablesPerWord = words.reduce((sum, word) => sum + syllable(word), 0) / words.length;
  const fleschScore = 206.835 - 1.015 * avgSentenceLength - 84.6 * avgSyllablesPerWord;
  const readabilityScore = Math.min(10, Math.max(0, fleschScore / 10));

  const finalScore = (sentenceLengthScore + simplicityScore + readabilityScore) / 3;

  return {
    score: Math.round(finalScore * 10) / 10,
    details: {
      avgSentenceLength: Math.round(avgSentenceLength),
      complexWordRatio: Math.round(complexityRatio * 100),
      fleschReadingEase: Math.round(fleschScore)
    }
  };
}

// 2. CLUTTER ELIMINATION
export function analyzeClutter(text) {
  const words = text.toLowerCase().split(/\s+/);
  const totalWords = words.length;

  // Common clutter words/phrases
  const clutterWords = [
    'very', 'really', 'actually', 'basically', 'certainly', 'definitely',
    'quite', 'rather', 'somewhat', 'fairly', 'pretty', 'kind of', 'sort of',
    'just', 'simply', 'utterly', 'absolutely', 'totally', 'completely',
    'in order to', 'the fact that', 'at this point in time', 'in my opinion',
    'it is important to note', 'it should be noted', 'it goes without saying'
  ];

  let clutterCount = 0;
  clutterWords.forEach(clutter => {
    const regex = new RegExp(`\\b${clutter}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) clutterCount += matches.length;
  });

  // Redundant phrases
  const redundancies = [
    /\bfree gift\b/gi,
    /\badvance planning\b/gi,
    /\bbasic fundamentals\b/gi,
    /\bend result\b/gi,
    /\bfinal outcome\b/gi,
    /\bpast history\b/gi,
    /\btrue facts\b/gi,
    /\bunexpected surprise\b/gi
  ];

  redundancies.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) clutterCount += matches.length * 2; // Weight redundancies more
  });

  const clutterRatio = clutterCount / totalWords;
  const score = Math.max(0, 10 - clutterRatio * 100);

  return {
    score: Math.round(score * 10) / 10,
    details: {
      clutterWords: clutterCount,
      clutterRatio: Math.round(clutterRatio * 100),
      wordsAnalyzed: totalWords
    }
  };
}

// 3. AUDIENCE AWARENESS
export function analyzeAudienceAwareness(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim());
  const words = text.split(/\s+/);

  // Technical jargon detection (simplified)
  const technicalTerms = text.match(/\b[A-Z][A-Z]+\b/g) || []; // Acronyms
  const jargonDensity = technicalTerms.length / words.length;
  const jargonScore = Math.max(0, 10 - jargonDensity * 50);

  // Second person usage ("you") - good for engagement
  const secondPersonCount = (text.match(/\byou\b/gi) || []).length;
  const engagementRatio = secondPersonCount / sentences.length;
  const engagementScore = Math.min(10, engagementRatio * 20);

  // Questions (engaging the reader)
  const questions = text.match(/\?/g) || [];
  const questionRatio = questions.length / sentences.length;
  const questionScore = Math.min(10, questionRatio * 30);

  const finalScore = (jargonScore + engagementScore + questionScore) / 3;

  return {
    score: Math.round(finalScore * 10) / 10,
    details: {
      technicalTerms: technicalTerms.length,
      secondPersonUsage: secondPersonCount,
      questions: questions.length,
      engagementLevel: engagementRatio > 0.1 ? 'High' : engagementRatio > 0.05 ? 'Medium' : 'Low'
    }
  };
}

// 4. VOICE & STYLE
export function analyzeVoiceAndStyle(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim());
  const totalSentences = sentences.length;

  // Passive voice detection (simplified)
  const passivePatterns = [
    /\b(is|are|was|were|been|being|be)\s+\w+ed\b/gi,
    /\b(is|are|was|were|been|being|be)\s+\w+en\b/gi
  ];

  let passiveCount = 0;
  passivePatterns.forEach(pattern => {
    const matches = text.match(pattern) || [];
    passiveCount += matches.length;
  });

  const passiveRatio = passiveCount / totalSentences;
  const activeVoiceScore = Math.max(0, 10 - passiveRatio * 20);

  // Sentence variety (length variation)
  const sentenceLengths = sentences.map(s => s.split(/\s+/).length);
  const avgLength = sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length;
  const variance = sentenceLengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / sentenceLengths.length;
  const varietyScore = Math.min(10, Math.sqrt(variance) * 2);

  // Strong verbs vs weak verbs
  const weakVerbs = (text.match(/\b(is|are|was|were|been|being|be|have|has|had|do|does|did)\b/gi) || []).length;
  const allVerbs = (text.match(/\b\w+ing\b|\b\w+ed\b|\b\w+s\b/gi) || []).length;
  const strongVerbRatio = 1 - (weakVerbs / Math.max(allVerbs, 1));
  const verbScore = strongVerbRatio * 10;

  const finalScore = (activeVoiceScore + varietyScore + verbScore) / 3;

  return {
    score: Math.round(finalScore * 10) / 10,
    details: {
      passiveVoiceRatio: Math.round(passiveRatio * 100),
      sentenceVariety: Math.round(variance),
      strongVerbRatio: Math.round(strongVerbRatio * 100)
    }
  };
}

// 5. STRUCTURE & ORGANIZATION
export function analyzeStructure(text) {
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
  const sentences = text.split(/[.!?]+/).filter(s => s.trim());

  // Paragraph length consistency
  const paragraphLengths = paragraphs.map(p => p.split(/\s+/).length);
  const avgParagraphLength = paragraphLengths.reduce((a, b) => a + b, 0) / paragraphs.length;
  const paragraphScore = avgParagraphLength > 50 && avgParagraphLength < 150 ? 10 :
                         avgParagraphLength > 30 && avgParagraphLength < 200 ? 7 : 4;

  // Transition words
  const transitionWords = [
    'however', 'therefore', 'furthermore', 'moreover', 'consequently',
    'nevertheless', 'thus', 'hence', 'accordingly', 'subsequently',
    'meanwhile', 'likewise', 'similarly', 'conversely', 'alternatively',
    'first', 'second', 'third', 'finally', 'next', 'then'
  ];

  let transitionCount = 0;
  transitionWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) transitionCount += matches.length;
  });

  const transitionRatio = transitionCount / sentences.length;
  const transitionScore = Math.min(10, transitionRatio * 50);

  // Logical flow (simple heuristic: related words in consecutive paragraphs)
  let flowScore = 7; // Default reasonable score
  if (paragraphs.length > 1) {
    let connections = 0;
    for (let i = 0; i < paragraphs.length - 1; i++) {
      const currentWords = new Set(paragraphs[i].toLowerCase().split(/\s+/));
      const nextWords = new Set(paragraphs[i + 1].toLowerCase().split(/\s+/));
      const intersection = [...currentWords].filter(w => nextWords.has(w) && w.length > 4);
      if (intersection.length > 3) connections++;
    }
    flowScore = Math.min(10, (connections / (paragraphs.length - 1)) * 10);
  }

  const finalScore = (paragraphScore + transitionScore + flowScore) / 3;

  return {
    score: Math.round(finalScore * 10) / 10,
    details: {
      paragraphCount: paragraphs.length,
      avgParagraphLength: Math.round(avgParagraphLength),
      transitionWords: transitionCount,
      flowConnections: Math.round(flowScore)
    }
  };
}

// 6. PRECISION & WORD CHOICE
export function analyzePrecision(text) {
  const words = text.toLowerCase().split(/\s+/);
  const totalWords = words.length;

  // Vague words
  const vagueWords = [
    'thing', 'things', 'stuff', 'nice', 'good', 'bad', 'big', 'small',
    'a lot', 'many', 'some', 'few', 'interesting', 'important', 'various'
  ];

  let vagueCount = 0;
  vagueWords.forEach(vague => {
    const regex = new RegExp(`\\b${vague}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) vagueCount += matches.length;
  });

  const vagueRatio = vagueCount / totalWords;
  const precisionScore = Math.max(0, 10 - vagueRatio * 100);

  // Concrete vs abstract nouns (simplified)
  const concreteIndicators = text.match(/\b\d+\b/g) || []; // Numbers indicate concrete
  const specificNouns = text.match(/\b[A-Z][a-z]+\b/g) || []; // Proper nouns
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const concreteScore = Math.min(10, (concreteIndicators.length + specificNouns.length) / sentences.length * 5);

  // Word variety (unique words ratio)
  const uniqueWords = new Set(words);
  const varietyRatio = uniqueWords.size / totalWords;
  const varietyScore = Math.min(10, varietyRatio * 20);

  const finalScore = (precisionScore + concreteScore + varietyScore) / 3;

  return {
    score: Math.round(finalScore * 10) / 10,
    details: {
      vagueWords: vagueCount,
      concreteExamples: concreteIndicators.length,
      uniqueWordRatio: Math.round(varietyRatio * 100)
    }
  };
}

// Calculate overall Zinsser score
export function calculateZinsserScore(text) {
  if (!text || text.trim().length === 0) {
    throw new Error('No text provided for analysis');
  }

  const principles = {
    clarity: {
      ...analyzeClarity(text),
      weight: 0.20,
      description: 'Sentence length, word complexity, readability'
    },
    clutter: {
      ...analyzeClutter(text),
      weight: 0.20,
      description: 'Filler words, redundancy, unnecessary qualifiers'
    },
    audience: {
      ...analyzeAudienceAwareness(text),
      weight: 0.15,
      description: 'Reading level, jargon use, engagement'
    },
    voice: {
      ...analyzeVoiceAndStyle(text),
      weight: 0.15,
      description: 'Active voice, sentence variety, strong verbs'
    },
    structure: {
      ...analyzeStructure(text),
      weight: 0.15,
      description: 'Paragraph flow, transitions, logical progression'
    },
    precision: {
      ...analyzePrecision(text),
      weight: 0.15,
      description: 'Specific words, concrete language, variety'
    }
  };

  // Calculate weighted average
  const overallScore = Object.values(principles).reduce((sum, principle) => {
    return sum + (principle.score * principle.weight);
  }, 0);

  // Round to 1 decimal place
  const finalScore = Math.round(overallScore * 10) / 10;

  // Generate interpretation
  let grade, message;
  if (finalScore >= 9) {
    grade = 'A+';
    message = 'Exceptional writing quality. Clear, engaging, and precise.';
  } else if (finalScore >= 8) {
    grade = 'A';
    message = 'Excellent writing. Minor improvements possible.';
  } else if (finalScore >= 7) {
    grade = 'B';
    message = 'Good writing quality. Some areas could be refined.';
  } else if (finalScore >= 6) {
    grade = 'C';
    message = 'Adequate writing. Several areas need improvement.';
  } else if (finalScore >= 5) {
    grade = 'D';
    message = 'Below average. Significant improvements needed.';
  } else {
    grade = 'F';
    message = 'Poor writing quality. Major revision required.';
  }

  // Generate specific suggestions based on lowest scores
  const suggestions = [];
  Object.entries(principles).forEach(([name, data]) => {
    if (data.score < 6) {
      switch(name) {
        case 'clarity':
          suggestions.push('Simplify sentences and reduce complex words');
          break;
        case 'clutter':
          suggestions.push('Remove unnecessary words and qualifiers');
          break;
        case 'audience':
          suggestions.push('Engage readers more directly and reduce jargon');
          break;
        case 'voice':
          suggestions.push('Use more active voice and vary sentence structure');
          break;
        case 'structure':
          suggestions.push('Improve paragraph flow and add transitions');
          break;
        case 'precision':
          suggestions.push('Use more specific and concrete language');
          break;
      }
    }
  });

  return {
    overallScore: finalScore,
    interpretation: { grade, message },
    principles,
    suggestions: suggestions.length > 0 ? suggestions : ['Maintain current quality standards'],
    timestamp: new Date().toISOString()
  };
}