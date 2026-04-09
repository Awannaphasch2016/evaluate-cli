# GEPA Optimization System for Blog Evaluator

## 🎯 Overview

This system implements GEPA (Gradient-based Evolutionary Prompt Optimization) to automatically improve the blog-llm evaluator's system prompt using LLM-as-judge metrics.

## 🏗️ Architecture

```
System Prompt v1 → GEPA Optimizer → System Prompt v2
    ↓                    ↑                 ↓
Training Data ←→ LLM-as-Judge ←→ Better Evaluations
```

## 📁 Directory Structure

```
evaluate-cli/
├── prompts/
│   ├── blog/
│   │   └── system_prompt_v1.md    # Current system prompt
│   └── prompt-loader.mjs          # Version management
├── gepa/
│   ├── training_data.json         # Synthetic Zinsser-style examples
│   ├── llm_judge.mjs              # LLM-as-judge evaluation
│   └── optimizer.mjs              # GEPA optimization engine
└── examples/
    └── zinsser-articles/          # Documentation and examples
```

## 🚀 Usage

### Run GEPA Optimization

```javascript
import { runOptimization } from './gepa/optimizer.mjs';

// Run optimization
const result = await runOptimization({
  generations: 5,        // Number of evolution cycles
  populationSize: 5,     // Prompt variants per generation
  startVersion: 'v1'     // Starting prompt version
});

console.log(`New version: ${result.newVersion}`);
```

### Use Optimized Prompts

```javascript
import { getSystemPrompt } from './src/lib/zinsser-llm-prompt.mjs';

// Use current version
const current = getSystemPrompt('v1');

// Use optimized version
const optimized = getSystemPrompt('v2');
```

### Test Optimization

```bash
cd /home/anak/dev/evaluate-cli
doppler run --project blog --config dev -- node -e "
import('./gepa/optimizer.mjs').then(m =>
  m.runOptimization({generations: 3, populationSize: 3})
)"
```

## 📊 Training Data

The system uses synthetic examples that perfectly embody Zinsser's writing principles:

1. **Clear Communication** - Demonstrates clarity and simplicity
2. **Authentic Voice** - Shows how to develop writing voice

Each example scores perfect 10/10 on all six Zinsser principles:
- Clarity & Simplicity
- Clutter Elimination
- Audience Awareness
- Voice & Style
- Structure & Organization
- Precision & Word Choice

## ⚖️ LLM-as-Judge Metrics

The optimization uses an LLM to evaluate how well the blog-llm evaluator recognizes excellent writing:

- **Input**: Blog evaluation vs. perfect expected evaluation
- **Output**: Score 0.0-1.0 for evaluation quality
- **Goal**: Train evaluator to give high scores to high-quality writing

## 🔄 Optimization Process

1. **Generate Variations**: Create improved versions of current prompt
2. **Test Performance**: Run each variant against training data
3. **Judge Quality**: Use LLM-as-judge to score evaluation accuracy
4. **Select Winners**: Keep best-performing prompt variants
5. **Evolve**: Create next generation from successful prompts
6. **Save Results**: Store optimized prompt as new version

## 📈 Expected Improvements

After optimization, the blog-llm evaluator should:
- Give excellent writing scores of 95-100 (vs. current ~75)
- Better recognize Zinsser's principles in action
- Provide more accurate assessments overall
- Show improved consistency across evaluations

## 🔧 Configuration

### Optimization Parameters
- `generations`: Number of evolution cycles (default: 5)
- `populationSize`: Variants per generation (default: 5)
- `startVersion`: Initial prompt version (default: 'v1')

### Training Data Format
```json
{
  "article": "Text that perfectly demonstrates Zinsser principles",
  "perfect_evaluation": {
    "overallScore": 100,
    "principles": { /* Perfect scores for each principle */ },
    "interpretation": { "grade": "A+", "message": "..." }
  }
}
```

## 🎯 Success Metrics

The optimization targets:
1. **Score Accuracy**: How close evaluations are to expected scores
2. **Principle Recognition**: Proper scoring of individual writing principles
3. **Grade Consistency**: Appropriate letter grades for quality levels
4. **Overall Calibration**: Better recognition of excellent vs. mediocre writing

## 🚀 Next Steps

1. **Run Initial Optimization**: Generate v2 prompt from current baseline
2. **Validate Results**: Test optimized evaluator on real blog content
3. **Iterate**: Continue optimization for v3, v4, etc. if needed
4. **Monitor Performance**: Track evaluation quality over time

The system is ready for optimization - just run the commands above to improve your blog evaluator!