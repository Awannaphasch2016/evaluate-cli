/**
 * Prompt Loader for Versioned Prompts
 *
 * Simple file-based prompt loading system for GEPA optimization
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load system prompt by version
 */
export function loadSystemPrompt(version = 'v1', type = 'blog') {
  const promptPath = path.join(__dirname, type, `system_prompt_${version}.md`);

  if (!fs.existsSync(promptPath)) {
    throw new Error(`System prompt version ${version} not found at ${promptPath}`);
  }

  const content = fs.readFileSync(promptPath, 'utf-8');

  // Remove markdown header and return just the prompt content
  const lines = content.split('\n');
  const promptStart = lines.findIndex(line => line.trim() && !line.startsWith('#'));

  if (promptStart === -1) {
    throw new Error(`No prompt content found in ${promptPath}`);
  }

  return lines.slice(promptStart).join('\n').trim();
}

/**
 * Save new system prompt version
 */
export function saveSystemPrompt(content, version) {
  const promptPath = path.join(__dirname, 'blog', `system_prompt_${version}.md`);

  const markdown = `# Zinsser Writing Evaluator System Prompt ${version}

${content}`;

  fs.writeFileSync(promptPath, markdown, 'utf-8');
  console.log(`Saved system prompt ${version} to ${promptPath}`);
}

/**
 * List available prompt versions
 */
export function listAvailableVersions() {
  const blogDir = path.join(__dirname, 'blog');

  if (!fs.existsSync(blogDir)) {
    return [];
  }

  const files = fs.readdirSync(blogDir);
  const versions = files
    .filter(file => file.startsWith('system_prompt_') && file.endsWith('.md'))
    .map(file => file.replace('system_prompt_', '').replace('.md', ''))
    .sort();

  return versions;
}