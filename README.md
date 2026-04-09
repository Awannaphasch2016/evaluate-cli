# Evaluate CLI

Universal content evaluation CLI with pluggable metrics, designed for agent-friendly operation.

## Features

- **Pluggable Evaluators**: Supports blog content, cold email copywriting, and advertising copy evaluation
- **Multiple Evaluation Frameworks**:
  - Zinsser Writing Principles for blog content
  - Alex Hormozi Cold Email Principles for email copywriting
  - AIDA/PAS/4Cs Frameworks for advertising copy with performance predictions
- **AI-Powered Analysis**: LLM-based evaluation with detailed feedback and suggestions
- **Langfuse Integration**: Tracks evaluation metrics for observability
- **Database Storage**: Saves evaluation results with trace IDs
- **Agent-Friendly**: Full JSON output support for CLI agents
- **Pipeline Compatible**: Works with stdin/stdout for Unix pipelines

## Installation

```bash
cd /home/anak/dev/evaluate-cli
npm install
chmod +x bin/evaluate.mjs

# Optional: Register with OpenCLI
./register-evaluate-opencli.sh
```

## Usage

### Basic Evaluation

```bash
# Evaluate blog content from stdin
cat article.md | evaluate blog

# Evaluate blog with AI analysis
evaluate blog-llm posts/my-article.md

# Evaluate cold email copywriting
evaluate email-llm cold-email.txt

# Evaluate advertising copy with framework detection
evaluate ad-copy facebook-ad.txt --platform facebook

# AI-powered ad copy analysis with performance predictions
evaluate ad-copy-llm google-ad.txt --platform google

# JSON output for agents
evaluate ad-copy-llm campaign.txt --json --platform instagram
```

### Compare Multiple Files

```bash
# Compare blog articles
evaluate blog-llm posts/*.md --compare

# Compare cold emails for optimization
evaluate email-llm email1.txt email2.txt --compare

# Compare ad copy variants for A/B testing
evaluate ad-copy-llm variant-a.txt variant-b.txt --compare --platform facebook

# Compare with JSON output for analysis
evaluate ad-copy-llm campaign*.txt --compare --json
```

### Integration with Blog CLI Workflow

```bash
# Complete workflow
echo "Write about React hooks" | blog spec | blog generate --save
blog sync --id abc123 | evaluate blog --save-trace
blog publish content.md
```

### Save Evaluation to Database

```bash
# Save blog evaluation with Langfuse trace
cat draft.md | evaluate blog-llm --save-trace --content-id xyz123

# Save email evaluation for A/B testing
evaluate email-llm variant-a.txt --save-trace --content-id email-test-1

# Save ad copy evaluation with campaign tracking
evaluate ad-copy-llm campaign-v2.txt --save-trace --content-id campaign-123

# Disable Langfuse tracking
evaluate ad-copy cold-email.txt --no-tracking
```

## Evaluation Metrics

### Blog Evaluator (Zinsser Principles)

1. **Clarity & Simplicity** (20% weight)
   - Sentence length
   - Word complexity
   - Readability score

2. **Clutter Elimination** (20% weight)
   - Filler words
   - Redundancies
   - Unnecessary qualifiers

3. **Audience Awareness** (15% weight)
   - Reading level
   - Jargon usage
   - Reader engagement

4. **Voice & Style** (15% weight)
   - Active vs passive voice
   - Sentence variety
   - Strong verbs

5. **Structure & Organization** (15% weight)
   - Paragraph flow
   - Transitions
   - Logical progression

6. **Precision & Word Choice** (15% weight)
   - Specific language
   - Concrete examples
   - Word variety

### Email-LLM Evaluator (Hormozi Principles)

Based on Alex Hormozi's $100M+ cold email framework:

1. **Value-First Approach** (25% weight)
   - Leading with immediate benefit to recipient
   - Clear problem-solution fit
   - Tangible outcome promises

2. **Personalization & Research** (20% weight)
   - Genuine research beyond just names
   - Company/industry-specific insights
   - Context-aware messaging

3. **Clarity & Simplicity** (20% weight)
   - Simple, conversational language
   - Scannable format and structure
   - One clear call-to-action

4. **Offer Quality** (15% weight)
   - Irresistible value proposition
   - Risk reversal elements
   - Low-friction engagement

5. **Psychological Triggers** (10% weight)
   - Curiosity gaps and social proof
   - Authority positioning
   - Appropriate urgency/scarcity

6. **Anti-Spam Optimization** (10% weight)
   - Natural language patterns
   - Technical deliverability factors
   - Unsubscribe compliance

**Additional Features:**
- Deliverability prediction (high/medium/low)
- Response likelihood assessment
- Hormozi-specific optimization suggestions

### Ad Copy Evaluators (AIDA/PAS/4Cs Frameworks)

#### Rule-Based (`ad-copy`)
Based on proven copywriting frameworks with performance prediction:

1. **Framework Compliance** (20% weight)
   - AIDA structure (Attention-Interest-Desire-Action)
   - PAS framework (Problem-Agitate-Solution)
   - 4Cs evaluation (Clear-Concise-Compelling-Credible)

2. **Headline Strength** (20% weight)
   - Attention-grabbing power and word count optimization
   - Power words and emotional hooks
   - Numbers and benefit focus

3. **Value Proposition Clarity** (15% weight)
   - Clear benefit articulation
   - Competitive differentiation
   - Target audience relevance

4. **Emotional Triggers** (15% weight)
   - Urgency and scarcity elements
   - Social proof and authority
   - FOMO and aspirational appeals

5. **CTA Effectiveness** (15% weight)
   - Action-oriented language
   - Urgency and incentive integration
   - Friction reduction

6. **Platform Optimization** (15% weight)
   - Character limit compliance
   - Format-specific best practices
   - Algorithm-friendly elements

**Performance Predictions:**
- CTR estimates based on platform benchmarks
- CVR predictions with confidence intervals
- Platform fit assessment (Facebook, Google, Instagram, LinkedIn)

#### AI-Powered (`ad-copy-llm`)
Advanced framework analysis with:
- Deep structural compliance evaluation
- Competitive positioning assessment
- A/B testing hypothesis generation
- Market insights and trend analysis
- Platform-specific optimization recommendations

## Database Schema

The evaluate CLI integrates with the blog workflow database:

- **evaluation_results**: Stores evaluation scores and Langfuse trace IDs
- **content**: References S3-stored content
- **generation_jobs**: Tracks Lambda generation requests
- **published_content**: Links evaluated content to published articles

## OpenCLI Integration

The evaluate CLI is discoverable by agents through OpenCLI:

```bash
# Agents can discover the tool
opencli list | grep evaluate

# Get tool capabilities
opencli describe evaluate
```

## Extending with New Evaluators

To add a new evaluator (e.g., for LinkedIn posts):

1. Create `src/evaluators/linkedin.mjs`
2. Export an async function: `evaluateLinkedIn(contents, options)`
3. Register in `bin/evaluate.mjs`:
   ```javascript
   const evaluators = {
     blog: evaluateBlog,
     'blog-llm': evaluateBlogLLM,
     'email-llm': evaluateEmailLLM,
     'ad-copy': evaluateAdCopy,
     'ad-copy-llm': evaluateAdCopyLLM,
     linkedin: evaluateLinkedIn
   };
   ```
4. Update help system and OpenCLI manifest for discoverability

## Configuration

### Environment Variables

- `SUPABASE_DATABASE_URL`: Database connection (via Doppler)
- `LANGFUSE_PUBLIC_KEY`: Langfuse API credentials
- `LANGFUSE_SECRET_KEY`: Langfuse API credentials
- `LANGFUSE_HOST`: Langfuse server URL
- `OPENROUTER_API_KEY`: Required for LLM-based evaluators (blog-llm, email-llm, ad-copy-llm)

### Doppler Integration

```bash
# Run with Doppler for credentials
doppler run --project blog --config dev -- evaluate blog article.md
```

## Architecture

```
evaluate-cli/
├── bin/
│   └── evaluate.mjs         # Main CLI entry point
├── src/
│   ├── evaluators/
│   │   ├── blog.mjs         # Blog content evaluator (rule-based)
│   │   ├── blog-llm.mjs     # Blog content evaluator (AI-powered)
│   │   ├── email-llm.mjs    # Cold email evaluator (AI-powered)
│   │   ├── ad-copy.mjs      # Ad copy evaluator (rule-based)
│   │   └── ad-copy-llm.mjs  # Ad copy evaluator (AI-powered)
│   └── lib/
│       ├── zinsser-metrics.mjs    # Zinsser principles implementation
│       ├── zinsser-llm-prompt.mjs # Zinsser LLM prompts
│       ├── hormozi-llm-prompt.mjs # Hormozi LLM prompts
│       ├── ad-copy-metrics.mjs    # Ad copy framework detection
│       ├── ad-copy-llm-prompt.mjs # Ad copy LLM prompts
│       ├── openrouter-client.mjs  # LLM API client
│       ├── langfuse-client.mjs    # Langfuse tracking
│       ├── database.mjs           # Supabase integration
│       ├── output.mjs             # Agent-friendly output
│       └── help.mjs               # Help system
├── prompts/
│   ├── blog/                # Blog evaluation prompts
│   ├── email/               # Email evaluation prompts
│   └── ad-copy/             # Ad copy evaluation prompts
└── package.json
```

## Workflow Integration

The evaluate CLI is part of a complete content workflow:

1. **Generate**: `blog spec | blog generate --save` → Creates generation_job & content records
2. **Evaluate**: `evaluate blog --save-trace` → Creates evaluation_result with trace_id
3. **Publish**: `blog publish` → Links to content via hash matching
4. **Track**: Full visibility through workflow_summary view

## License

MIT