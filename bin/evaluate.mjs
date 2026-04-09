#!/usr/bin/env node

import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as output from '../src/lib/output.mjs';
import { evaluateBlog } from '../src/evaluators/blog.mjs';
import { evaluateBlogLLM } from '../src/evaluators/blog-llm.mjs';
import { evaluateEmailLLM } from '../src/evaluators/email-llm.mjs';
import { evaluateAdCopy } from '../src/evaluators/ad-copy.mjs';
import { evaluateAdCopyLLM } from '../src/evaluators/ad-copy-llm.mjs';
import { saveEvaluation } from '../src/lib/database.mjs';
import { showHelp } from '../src/lib/help.mjs';

const evaluators = {
  blog: evaluateBlog,
  'blog-llm': evaluateBlogLLM,
  'email-llm': evaluateEmailLLM,
  'ad-copy': evaluateAdCopy,
  'ad-copy-llm': evaluateAdCopyLLM,
  // Future: linkedin, twitter, etc.
};

async function main() {
  try {
    const { positionals, values } = parseArgs({
      allowPositionals: true,
      options: {
        help: { type: 'boolean', short: 'h' },
        json: { type: 'boolean' },
        verbose: { type: 'boolean', short: 'v' },
        quiet: { type: 'boolean', short: 'q' },
        'save-trace': { type: 'boolean' },
        'content-id': { type: 'string' },
        compare: { type: 'boolean' },
        file: { type: 'string', short: 'f' },
        'no-tracking': { type: 'boolean' },
        platform: { type: 'string' }
      }
    });

    const [evaluatorType, ...files] = positionals;

    // Handle help
    if (values.help || !evaluatorType) {
      showHelp(values);
      process.exit(0);
    }

    // Check if evaluator exists
    if (!evaluators[evaluatorType]) {
      output.error({
        code: 'UNKNOWN_EVALUATOR',
        message: `Unknown evaluator: ${evaluatorType}`,
        suggestions: [
          `Available evaluators: ${Object.keys(evaluators).join(', ')}`,
          'Use: evaluate blog < content.md',
          'Or: evaluate blog file1.md file2.md --compare'
        ]
      }, values);
      process.exit(1);
    }

    // Get content to evaluate
    const content = await getContent(files, values);
    if (!content || content.length === 0) {
      output.error({
        code: 'NO_CONTENT',
        message: 'No content provided to evaluate',
        suggestions: [
          'Pipe content: cat article.md | evaluate blog',
          'Or specify files: evaluate blog article.md',
          'Or use --file: evaluate blog --file article.md'
        ]
      }, values);
      process.exit(1);
    }

    // Run evaluation
    const evaluator = evaluators[evaluatorType];
    const results = await evaluator(content, values);

    // Save to database if requested
    if (values['save-trace'] && results.traceId) {
      await saveEvaluation({
        contentId: values['content-id'],
        traceId: results.traceId,
        evaluationType: evaluatorType,
        score: results.overallScore || results.score,
        metadata: results
      });

      if (!values.quiet && !values.json) {
        output.info('Evaluation saved to database', values);
      }
    }

    // Output results
    output.success(results, values);

  } catch (error) {
    output.error({
      code: 'EVALUATION_ERROR',
      message: error.message,
      stack: error.stack
    }, { json: false });
    process.exit(1);
  }
}

async function getContent(files, options) {
  const contents = [];

  // Read from files if provided
  if (files && files.length > 0) {
    for (const file of files) {
      try {
        const content = readFileSync(resolve(process.cwd(), file), 'utf-8');
        contents.push({ file, content });
      } catch (error) {
        throw new Error(`Cannot read file ${file}: ${error.message}`);
      }
    }
  }

  // Read from --file option
  if (options.file) {
    try {
      const content = readFileSync(resolve(process.cwd(), options.file), 'utf-8');
      contents.push({ file: options.file, content });
    } catch (error) {
      throw new Error(`Cannot read file ${options.file}: ${error.message}`);
    }
  }

  // Read from stdin if no files provided
  if (contents.length === 0 && !process.stdin.isTTY) {
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const content = Buffer.concat(chunks).toString('utf-8');
    contents.push({ file: 'stdin', content });
  }

  return contents;
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});