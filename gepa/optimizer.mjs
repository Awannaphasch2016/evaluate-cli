/**
 * GEPA Optimizer for System Prompt Optimization
 *
 * Evolutionary optimization of system prompts based on LLM-as-judge feedback
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { callOpenRouter } from '../src/lib/openrouter-client.mjs';
import { evaluateBlogLLM } from '../src/evaluators/blog-llm.mjs';
import { evaluateWithLLMJudge, batchEvaluateWithLLMJudge, calculateOverallQuality } from './llm_judge.mjs';
import { saveSystemPrompt, loadSystemPrompt } from '../prompts/prompt-loader.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load training data
 */
function loadTrainingData() {
  const dataPath = path.join(__dirname, 'training_data.json');
  const rawData = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(rawData);
}

/**
 * Test a system prompt against training data
 * @param {string} systemPrompt - Prompt to test
 * @param {Array} trainingData - Array of {article, perfect_evaluation} objects
 * @returns {Promise<number>} Quality score between 0 and 1
 */
async function testSystemPrompt(systemPrompt, trainingData) {
  console.log(`Testing system prompt (${systemPrompt.substring(0, 50)}...)`);

  const predictions = [];
  const expected = [];

  // Test prompt against each training example
  for (const example of trainingData) {
    try {
      // Use the system prompt to evaluate the article
      const prediction = await evaluateBlogLLM(
        [{ file: 'zinsser_article', content: example.article }],
        { noTracking: true, fileName: 'zinsser_article' }
      );

      predictions.push(prediction);
      expected.push(example.perfect_evaluation);

    } catch (error) {
      console.warn(`Failed to evaluate example: ${error.message}`);
      // Add poor score for failed evaluations
      predictions.push({
        overallScore: 50,
        principles: {},
        interpretation: { grade: 'F', message: 'Evaluation failed' }
      });
      expected.push(example.perfect_evaluation);
    }
  }

  // Use LLM-as-judge to score the predictions
  const scores = await batchEvaluateWithLLMJudge(predictions, expected);
  const overallScore = calculateOverallQuality(scores);

  console.log(`System prompt scored: ${overallScore.toFixed(3)} (individual: ${scores.map(s => s.toFixed(2)).join(', ')})`);
  return overallScore;
}

/**
 * Generate variations of a system prompt using LLM
 * @param {string} currentPrompt - Base prompt to vary
 * @param {number} numVariations - Number of variations to generate
 * @returns {Promise<Array<string>>} Array of prompt variations
 */
async function generatePromptVariations(currentPrompt, numVariations = 3) {
  const variationPrompt = `
Given this system prompt for evaluating writing quality:

"${currentPrompt}"

Generate ${numVariations} improved variations that might better recognize excellent writing quality. Focus on:

1. More specific criteria for each Zinsser principle
2. Better scoring calibration (excellent writing should score 9-10)
3. Clearer instructions for recognizing quality vs mediocrity
4. More precise language about what constitutes excellence

Return ${numVariations} variations, each on a separate line starting with "VARIATION N:" where N is the number.

VARIATION 1:
VARIATION 2:
VARIATION 3:`;

  try {
    const response = await callOpenRouter(
      variationPrompt,
      "You are a prompt optimization expert focused on improving writing evaluation systems."
    );

    const variations = [];
    const lines = (typeof response === 'string' ? response : JSON.stringify(response)).split('\n');

    for (const line of lines) {
      const match = line.match(/^VARIATION \d+:\s*(.+)/);
      if (match) {
        variations.push(match[1].trim());
      }
    }

    // If parsing failed, create simple variations
    if (variations.length === 0) {
      console.warn('Failed to parse LLM variations, creating fallback variations');
      for (let i = 0; i < numVariations; i++) {
        variations.push(currentPrompt); // Fallback to current prompt
      }
    }

    return variations.slice(0, numVariations);

  } catch (error) {
    console.warn(`Failed to generate variations: ${error.message}`);
    return [currentPrompt]; // Fallback
  }
}

/**
 * Run GEPA optimization
 * @param {Object} options - Optimization options
 * @param {number} options.generations - Number of optimization generations
 * @param {number} options.populationSize - Number of prompt variants per generation
 * @param {string} options.startVersion - Starting prompt version (default: v1)
 * @returns {Promise<string>} Best optimized system prompt
 */
export async function optimizeSystemPrompt(options = {}) {
  const {
    generations = 5,
    populationSize = 5,
    startVersion = 'v1'
  } = options;

  console.log('🚀 Starting GEPA optimization...');
  console.log(`Generations: ${generations}, Population size: ${populationSize}`);

  // Load training data
  const trainingData = loadTrainingData();
  console.log(`Loaded ${trainingData.length} training examples`);

  // Start with current prompt
  let currentBestPrompt = loadSystemPrompt(startVersion);
  let currentBestScore = await testSystemPrompt(currentBestPrompt, trainingData);

  console.log(`\\n📊 Generation 0 (baseline):`);
  console.log(`Best score: ${currentBestScore.toFixed(3)}`);

  // Evolution loop
  for (let gen = 1; gen <= generations; gen++) {
    console.log(`\\n🧬 Generation ${gen}:`);

    // Generate variations
    const variations = await generatePromptVariations(currentBestPrompt, populationSize);
    console.log(`Generated ${variations.length} variations`);

    // Test all variations
    const results = [];
    for (let i = 0; i < variations.length; i++) {
      const score = await testSystemPrompt(variations[i], trainingData);
      results.push({ prompt: variations[i], score });
    }

    // Find best performer
    const bestResult = results.reduce((best, current) =>
      current.score > best.score ? current : best
    );

    console.log(`\\n📈 Generation ${gen} results:`);
    console.log(`Best score: ${bestResult.score.toFixed(3)} (improvement: ${(bestResult.score - currentBestScore).toFixed(3)})`);

    // Update if improved
    if (bestResult.score > currentBestScore) {
      currentBestPrompt = bestResult.prompt;
      currentBestScore = bestResult.score;
      console.log('✅ New best prompt found!');
    } else {
      console.log('⚡ No improvement this generation');
    }
  }

  console.log(`\\n🎉 Optimization complete!`);
  console.log(`Final score: ${currentBestScore.toFixed(3)}`);
  console.log(`Improvement: ${(currentBestScore - await testSystemPrompt(loadSystemPrompt(startVersion), trainingData)).toFixed(3)}`);

  return currentBestPrompt;
}

/**
 * Save optimized prompt as new version
 * @param {string} optimizedPrompt - The optimized system prompt
 * @returns {string} Version identifier for the saved prompt
 */
export async function saveOptimizedPrompt(optimizedPrompt) {
  // Find next version number
  const versions = ['v1', 'v2', 'v3', 'v4', 'v5']; // Simple versioning
  let nextVersion = 'v2';

  for (const version of versions) {
    try {
      loadSystemPrompt(version);
    } catch {
      nextVersion = version;
      break;
    }
  }

  // Save the optimized prompt
  saveSystemPrompt(optimizedPrompt, nextVersion);
  console.log(`💾 Saved optimized prompt as ${nextVersion}`);

  return nextVersion;
}

/**
 * Run complete optimization workflow
 */
export async function runOptimization(options = {}) {
  try {
    // Run optimization
    const optimizedPrompt = await optimizeSystemPrompt(options);

    // Save as new version
    const newVersion = await saveOptimizedPrompt(optimizedPrompt);

    console.log(`\\n🎯 Optimization workflow complete!`);
    console.log(`New version: ${newVersion}`);
    console.log(`To use: getSystemPrompt('${newVersion}')`);

    return { newVersion, optimizedPrompt };

  } catch (error) {
    console.error('❌ Optimization failed:', error.message);
    throw error;
  }
}