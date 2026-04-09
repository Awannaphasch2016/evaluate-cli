export function showHelp(options = {}) {
  const help = {
    description: 'Universal content evaluation CLI with pluggable metrics',
    usage: 'evaluate <type> [files...] [options]',

    evaluators: {
      blog: 'Evaluate blog content using Zinsser writing principles (rule-based)',
      'blog-llm': 'Evaluate blog content using Zinsser principles with AI judgment',
      'email-llm': 'Evaluate cold email copywriting using Hormozi principles with AI analysis',
      'ad-copy': 'Evaluate advertising copy using proven frameworks (rule-based)',
      'ad-copy-llm': 'Evaluate advertising copy using AIDA/PAS frameworks with AI analysis',
      // Future: linkedin, twitter, etc.
    },

    options: [
      { flag: '--help, -h', description: 'Show this help message' },
      { flag: '--json', description: 'Output results as JSON' },
      { flag: '--verbose, -v', description: 'Show detailed output' },
      { flag: '--quiet, -q', description: 'Suppress non-essential output' },
      { flag: '--save-trace', description: 'Save evaluation to database with Langfuse trace' },
      { flag: '--content-id <id>', description: 'Link evaluation to specific content ID' },
      { flag: '--compare', description: 'Compare multiple files' },
      { flag: '--file <path>, -f', description: 'Specify input file' },
      { flag: '--no-tracking', description: 'Disable Langfuse tracking' },
      { flag: '--platform <name>', description: 'Target platform (facebook, google, instagram, linkedin)' }
    ],

    examples: [
      '# Evaluate blog from stdin (rule-based)',
      'cat article.md | evaluate blog',
      '',
      '# Evaluate with AI judgment (LLM-based)',
      'evaluate blog-llm posts/my-article.md',
      '',
      '# Evaluate cold email copywriting',
      'evaluate email-llm cold-email.txt',
      '',
      '# Evaluate ad copy for Facebook',
      'evaluate ad-copy facebook-ad.txt --platform facebook',
      '',
      '# Evaluate ad copy with AI analysis',
      'evaluate ad-copy-llm google-ad.txt --platform google',
      '',
      '# Compare multiple ad variants',
      'evaluate ad-copy-llm ad-a.txt ad-b.txt --compare',
      '',
      '# Save evaluation with trace',
      'cat draft.md | evaluate blog --save-trace --content-id abc123',
      '',
      '# Pipeline with blog CLI',
      'blog sync --id xyz | evaluate blog --save-trace',
      '',
      '# JSON output for agents',
      'evaluate ad-copy-llm facebook-ad.txt --json --platform facebook'
    ],

    workflow: {
      description: 'Integration with blog publishing workflow',
      steps: [
        '1. Generate content: echo "idea" | blog spec | blog generate --save',
        '2. Download from S3: blog sync --id <content-id> > draft.md',
        '3. Evaluate quality: cat draft.md | evaluate blog --save-trace',
        '4. Publish if good: blog publish draft.md'
      ]
    },

    metrics: {
      blog: {
        description: 'Based on William Zinsser\'s "On Writing Well"',
        principles: [
          'Clarity & Simplicity: Sentence length, word complexity, readability',
          'Clutter Elimination: Filler words, redundancy, unnecessary qualifiers',
          'Audience Awareness: Reading level, jargon use, engagement',
          'Voice & Style: Active voice, sentence variety, strong verbs',
          'Structure & Organization: Paragraph flow, transitions, logical progression',
          'Precision & Word Choice: Specific words, concrete language, variety'
        ],
        scoring: 'Each principle scored 0-10, weighted average creates overall score'
      },
      'blog-llm': {
        description: 'AI-powered evaluation using same Zinsser principles',
        benefits: [
          'Contextual understanding of writing quality',
          'Detailed feedback with specific examples from text',
          'Cross-learning suggestions when comparing articles',
          'Identifies exemplary and problematic paragraphs'
        ],
        requirements: 'Requires OPENROUTER_API_KEY in Doppler configuration'
      },
      'email-llm': {
        description: 'AI-powered cold email evaluation using Alex Hormozi\'s proven principles',
        principles: [
          'Value-First Approach: Leading with immediate benefit to recipient',
          'Personalization & Research: Genuine research beyond just names',
          'Clarity & Simplicity: Simple, conversational language',
          'Offer Quality: Irresistible value propositions',
          'Psychological Triggers: Curiosity, social proof, authority',
          'Anti-Spam Optimization: Technical deliverability factors'
        ],
        scoring: 'Weighted average: Value (25%), Personalization (20%), Clarity (20%), Offer (15%), Psychology (10%), Deliverability (10%)',
        features: [
          'Deliverability prediction (high/medium/low)',
          'Response likelihood assessment',
          'Cold email optimization suggestions',
          'Cross-learning when comparing multiple emails'
        ],
        requirements: 'Requires OPENROUTER_API_KEY in Doppler configuration'
      },
      'ad-copy': {
        description: 'Rule-based advertising copy evaluation using proven frameworks',
        frameworks: [
          'AIDA: Attention-Interest-Desire-Action structure analysis',
          'PAS: Problem-Agitate-Solution framework detection',
          '4Cs: Clear-Concise-Compelling-Credible evaluation'
        ],
        scoring: 'Weighted average: Framework (20%), Headline (20%), Value Prop (15%), Emotions (15%), CTA (15%), Platform (15%)',
        features: [
          'Framework detection and compliance scoring',
          'Headline strength analysis with power word detection',
          'Emotional trigger identification (urgency, scarcity, social proof)',
          'CTA effectiveness evaluation',
          'Platform-specific optimization scoring',
          'Performance prediction (CTR/CVR estimates)'
        ]
      },
      'ad-copy-llm': {
        description: 'AI-powered advertising copy evaluation with deep framework analysis',
        frameworks: [
          'Advanced AIDA, PAS, and 4Cs framework compliance',
          'Platform-specific optimization analysis',
          'Competitive positioning assessment',
          'A/B testing hypothesis generation'
        ],
        scoring: 'AI-weighted evaluation with context awareness and industry benchmarking',
        features: [
          'Deep framework structure analysis',
          'Performance prediction with confidence intervals',
          'Platform-specific optimization recommendations',
          'Cross-learning suggestions for ad comparison',
          'Market positioning and differentiation analysis',
          'A/B testing recommendations with success metrics'
        ],
        platforms: 'Optimized for Facebook, Google Ads, Instagram, LinkedIn',
        requirements: 'Requires OPENROUTER_API_KEY in Doppler configuration'
      }
    }
  };

  if (options.json) {
    console.log(JSON.stringify(help, null, 2));
  } else {
    console.log(`\n${help.description}`);
    console.log(`\nUsage: ${help.usage}`);

    console.log('\nAvailable Evaluators:');
    Object.entries(help.evaluators).forEach(([type, desc]) => {
      console.log(`  ${type.padEnd(12)} ${desc}`);
    });

    console.log('\nOptions:');
    help.options.forEach(opt => {
      console.log(`  ${opt.flag.padEnd(25)} ${opt.description}`);
    });

    console.log('\nExamples:');
    help.examples.forEach(ex => console.log(`  ${ex}`));

    console.log('\nWorkflow Integration:');
    console.log(`  ${help.workflow.description}`);
    help.workflow.steps.forEach(step => console.log(`    ${step}`));

    console.log('\nBlog Evaluation Metrics:');
    console.log(`  ${help.metrics.blog.description}`);
    help.metrics.blog.principles.forEach(p => console.log(`  • ${p}`));
    console.log(`  Scoring: ${help.metrics.blog.scoring}`);

    console.log('\nBlog-LLM Evaluation:');
    console.log(`  ${help.metrics['blog-llm'].description}`);
    console.log('  Benefits:');
    help.metrics['blog-llm'].benefits.forEach(b => console.log(`  • ${b}`));
    console.log(`  Note: ${help.metrics['blog-llm'].requirements}`);

    console.log('\nEmail-LLM Evaluation (Hormozi Principles):');
    console.log(`  ${help.metrics['email-llm'].description}`);
    console.log('  Principles:');
    help.metrics['email-llm'].principles.forEach(p => console.log(`  • ${p}`));
    console.log(`  Scoring: ${help.metrics['email-llm'].scoring}`);
    console.log('  Features:');
    help.metrics['email-llm'].features.forEach(f => console.log(`  • ${f}`));
    console.log(`  Note: ${help.metrics['email-llm'].requirements}`);

    console.log('\nAd Copy Evaluation (Rule-Based):');
    console.log(`  ${help.metrics['ad-copy'].description}`);
    console.log('  Frameworks:');
    help.metrics['ad-copy'].frameworks.forEach(f => console.log(`  • ${f}`));
    console.log(`  Scoring: ${help.metrics['ad-copy'].scoring}`);
    console.log('  Features:');
    help.metrics['ad-copy'].features.forEach(f => console.log(`  • ${f}`));

    console.log('\nAd Copy-LLM Evaluation (AI-Powered):');
    console.log(`  ${help.metrics['ad-copy-llm'].description}`);
    console.log('  Frameworks:');
    help.metrics['ad-copy-llm'].frameworks.forEach(f => console.log(`  • ${f}`));
    console.log(`  Scoring: ${help.metrics['ad-copy-llm'].scoring}`);
    console.log('  Features:');
    help.metrics['ad-copy-llm'].features.forEach(f => console.log(`  • ${f}`));
    console.log(`  Platforms: ${help.metrics['ad-copy-llm'].platforms}`);
    console.log(`  Note: ${help.metrics['ad-copy-llm'].requirements}`);

    console.log('\nFor more info: https://github.com/yourusername/evaluate-cli');
  }
}