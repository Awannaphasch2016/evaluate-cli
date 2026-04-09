#!/usr/bin/env node

/**
 * Script to populate training_data.json with synthetic Zinsser-style examples
 *
 * Usage: node update_training_data.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Synthetic training examples that follow Zinsser's principles
const syntheticExamples = [
  {
    article: `Good writing serves the reader, not the writer's ego. Each sentence should advance your argument. Each paragraph should build toward your conclusion.

Many writers fall into the trap of complexity. They use long words when short ones work better. They pile on qualifiers and hedge their statements. They circle around their point instead of stating it directly.

This approach fails. Readers want clarity. They want to understand your message without working for it. Your job is to make their job easy.

How do you achieve this? Start with simple sentences. Use active voice. Choose specific nouns and strong verbs. Cut every unnecessary word.

Consider these examples:
- Weak: "It appears that there might be some possibility of rain."
- Strong: "It may rain."

The first version uses thirteen words to express what three words accomplish. The extra words don't add meaning—they subtract clarity.

Remember this rule: If you can cut a word without losing meaning, cut it. Your reader will thank you.`,
    perfect_evaluation: {
      overallScore: 100,
      principles: {
        clarity_simplicity: {
          score: 10,
          analysis: "Perfect demonstration of clear, direct language with concrete examples",
          examples: ["Good writing serves the reader, not the writer's ego.", "It may rain."]
        },
        clutter_elimination: {
          score: 10,
          analysis: "Masterful elimination of unnecessary words, directly teaches clutter removal",
          examples: ["Cut every unnecessary word.", "The extra words don't add meaning—they subtract clarity."]
        },
        audience_awareness: {
          score: 10,
          analysis: "Directly addresses reader needs and writer obligations",
          examples: ["Readers want clarity.", "Your job is to make their job easy."]
        },
        voice_style: {
          score: 10,
          analysis: "Strong, authoritative voice with active constructions",
          examples: ["This approach fails.", "Remember this rule:"]
        },
        structure_organization: {
          score: 10,
          analysis: "Logical flow from problem to solution with clear examples",
          examples: ["How do you achieve this?", "Consider these examples:"]
        },
        precision_word_choice: {
          score: 10,
          analysis: "Precise language with specific, actionable advice",
          examples: ["Choose specific nouns and strong verbs", "thirteen words to express what three words accomplish"]
        }
      },
      interpretation: {
        grade: "A+",
        message: "Exemplary demonstration of all Zinsser principles - teaches clarity while embodying it"
      },
      strengths: [
        "Perfect clarity without sacrificing depth",
        "Teaches by example rather than theory",
        "Concrete before/after examples"
      ],
      weaknesses: [],
      suggestions: [],
      exemplaryParagraphs: [
        "Good writing serves the reader, not the writer's ego. Each sentence should advance your argument. Each paragraph should build toward your conclusion."
      ],
      problematicParagraphs: []
    }
  },

  {
    article: `Your writing voice is not an accident. It's a choice.

Some writers try to sound like someone else—a famous author, a scholarly expert, a corporate executive. This strategy backfires. Readers sense the artifice. They hear the false notes.

Authentic writing comes from authentic voice. Write as yourself, not as who you think you should be. Your natural voice, refined and focused, will serve you better than any borrowed style.

But how do you find this voice? Practice helps. Read your work aloud. Listen for awkward phrases. Notice where you lose energy. Mark passages that feel forced.

Your best writing sounds like you talking to a friend—informed, thoughtful, but natural. This doesn't mean casual or sloppy. It means honest and direct.

Trust your instincts. When something feels wrong on the page, it probably is wrong. When something flows easily, you're likely on the right track.

Writing is personal. Make it yours.`,
    perfect_evaluation: {
      overallScore: 100,
      principles: {
        clarity_simplicity: {
          score: 10,
          analysis: "Crystal clear message about authentic voice with simple language",
          examples: ["Your writing voice is not an accident. It's a choice.", "Writing is personal. Make it yours."]
        },
        clutter_elimination: {
          score: 10,
          analysis: "No wasted words, each sentence contributes to the central message",
          examples: ["This strategy backfires.", "Trust your instincts."]
        },
        audience_awareness: {
          score: 10,
          analysis: "Speaks directly to writers' common struggles with voice",
          examples: ["Some writers try to sound like someone else", "When something feels wrong on the page"]
        },
        voice_style: {
          score: 10,
          analysis: "Strong, confident voice that demonstrates the principles it teaches",
          examples: ["Readers sense the artifice.", "This doesn't mean casual or sloppy."]
        },
        structure_organization: {
          score: 10,
          analysis: "Perfect progression from problem to solution to encouragement",
          examples: ["But how do you find this voice?", "Trust your instincts."]
        },
        precision_word_choice: {
          score: 10,
          analysis: "Every word chosen for maximum impact and clarity",
          examples: ["artifice", "refined and focused", "honest and direct"]
        }
      },
      interpretation: {
        grade: "A+",
        message: "Perfect embodiment of authentic voice while teaching about voice"
      },
      strengths: [
        "Practices what it preaches about authentic voice",
        "Provides practical steps for finding voice",
        "Balances encouragement with concrete advice"
      ],
      weaknesses: [],
      suggestions: [],
      exemplaryParagraphs: [
        "Your best writing sounds like you talking to a friend—informed, thoughtful, but natural. This doesn't mean casual or sloppy. It means honest and direct."
      ],
      problematicParagraphs: []
    }
  }
];

// Update the training data file
const trainingDataPath = path.resolve(__dirname, '../../gepa/training_data.json');

try {
  console.log('📝 Updating training data with synthetic Zinsser-style examples...');

  // Write the synthetic examples to training_data.json
  fs.writeFileSync(trainingDataPath, JSON.stringify(syntheticExamples, null, 2));

  console.log(`✅ Successfully updated ${trainingDataPath}`);
  console.log(`📊 Added ${syntheticExamples.length} synthetic training examples`);
  console.log('🎯 Each example scores perfect 10/10 on all Zinsser principles');
  console.log('');
  console.log('Next steps:');
  console.log('1. Run GEPA optimization: import { runOptimization } from "./gepa/optimizer.mjs"');
  console.log('2. Test optimized prompts with actual blog content');
  console.log('3. Add more synthetic examples if needed');

} catch (error) {
  console.error('❌ Failed to update training data:', error.message);
  process.exit(1);
}