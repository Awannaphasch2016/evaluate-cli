import fetch from 'node-fetch';
import { execSync } from 'node:child_process';

/**
 * OpenRouter API client for LLM-based evaluation
 */

let credentials = null;

/**
 * Get OpenRouter credentials from Doppler
 */
function getCredentials() {
  if (credentials) return credentials;

  try {
    // Get credentials from Doppler
    const secretsOutput = execSync('doppler --project blog --config dev secrets --json', {
      encoding: 'utf-8'
    });

    const secrets = JSON.parse(secretsOutput);

    credentials = {
      apiKey: secrets.OPENROUTER_API_KEY?.computed || secrets.OPENROUTER_API_KEY,
      modelName: secrets.OPENROUTER_MODEL?.computed || secrets.OPENROUTER_MODEL || 'openai/gpt-4o-mini'
    };

    if (!credentials.apiKey) {
      throw new Error('OPENROUTER_API_KEY not found in Doppler secrets');
    }

    return credentials;
  } catch (error) {
    console.warn('Warning: Could not retrieve OpenRouter credentials from Doppler');
    console.warn('To enable LLM evaluation, set up OpenRouter API key in Doppler');
    return null;
  }
}

/**
 * Call OpenRouter API with a prompt
 */
export async function callOpenRouter(prompt, systemPrompt = null) {
  const creds = getCredentials();
  if (!creds) {
    throw new Error('OpenRouter credentials not available');
  }

  const messages = [];

  if (systemPrompt) {
    messages.push({
      role: 'system',
      content: systemPrompt
    });
  }

  messages.push({
    role: 'user',
    content: prompt
  });

  const headers = {
    'Authorization': `Bearer ${creds.apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://github.com/evaluate-cli',
    'X-Title': 'Evaluate CLI - Zinsser LLM Evaluator'
  };

  const payload = {
    model: creds.modelName,
    messages: messages,
    temperature: 0.3, // Lower temperature for more consistent evaluation
    max_tokens: 2000,
    response_format: { type: "json_object" } // Request JSON response
  };

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid response from OpenRouter API');
    }

    const content = data.choices[0].message.content;

    // Parse JSON response
    try {
      return JSON.parse(content);
    } catch (parseError) {
      console.warn('Warning: Could not parse LLM response as JSON, returning raw content');
      return content;
    }
  } catch (error) {
    throw new Error(`Failed to call OpenRouter API: ${error.message}`);
  }
}

/**
 * Evaluate text using LLM with structured prompt
 */
export async function evaluateWithLLM(text, evaluationPrompt, systemPrompt) {
  try {
    const result = await callOpenRouter(evaluationPrompt, systemPrompt);
    return result;
  } catch (error) {
    throw new Error(`LLM evaluation failed: ${error.message}`);
  }
}

/**
 * Check if OpenRouter is configured
 */
export function isOpenRouterConfigured() {
  const creds = getCredentials();
  return creds !== null && creds.apiKey !== undefined;
}