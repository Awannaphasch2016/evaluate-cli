// Unified output handling for agent-friendly CLI

export function success(data, options = {}) {
  if (options.json) {
    console.log(JSON.stringify({
      status: 'success',
      ...data
    }, null, 2));
  } else if (!options.quiet) {
    if (typeof data === 'string') {
      console.log(`✅ ${data}`);
    } else if (data.message) {
      console.log(`✅ ${data.message}`);
      if (data.details) {
        Object.entries(data.details).forEach(([key, value]) => {
          console.log(`   ${key}: ${value}`);
        });
      }
    } else {
      // For comparison results
      if (data.evaluationType === 'blog-comparison') {
        console.log(`\n📊 Article Comparison Results`);
        console.log(`   Articles Evaluated: ${data.articleCount}`);
        console.log(`   Average Score: ${data.summary.averageScore.toFixed(1)}%\n`);

        console.log('   Rankings:');
        data.articles.forEach(article => {
          const fileName = article.file.split('/').pop();
          console.log(`   ${article.rank}. ${fileName}`);
          console.log(`      Score: ${article.score}% (${article.interpretation.grade})`);
        });

        console.log(`\n   📈 Best Article: ${data.summary.best.file.split('/').pop()}`);
        console.log(`      Score: ${data.summary.best.score}%`);
        console.log(`\n   📉 Needs Most Work: ${data.summary.worst.file.split('/').pop()}`);
        console.log(`      Score: ${data.summary.worst.score}%`);

        if (data.traceUrl) {
          console.log(`\n   🔗 View detailed metrics: ${data.traceUrl}`);
        }
      }
      // For single evaluation results
      else if (data.overallScore !== undefined) {
        console.log(`\n📊 Evaluation Results`);
        console.log(`   Overall Score: ${data.overallScore}%`);
        if (data.interpretation) {
          console.log(`   Grade: ${data.interpretation.grade}`);
          console.log(`   ${data.interpretation.message}`);
        }
        if (data.principles) {
          console.log('\n   Principle Scores:');
          Object.entries(data.principles).forEach(([principle, info]) => {
            console.log(`   • ${principle}: ${info.score}/10`);
          });
        }
        if (data.suggestions) {
          console.log('\n   Suggestions:');
          data.suggestions.forEach(suggestion => {
            console.log(`   - ${suggestion}`);
          });
        }
        if (data.traceUrl) {
          console.log(`\n   📈 View detailed metrics: ${data.traceUrl}`);
        }
      }
    }
  }
}

export function error(data, options = {}) {
  if (options.json) {
    console.log(JSON.stringify({
      status: 'error',
      ...data
    }, null, 2));
  } else {
    console.error(`❌ Error: ${data.message}`);
    if (data.code) {
      console.error(`   Code: ${data.code}`);
    }
    if (data.suggestions && data.suggestions.length > 0) {
      console.error('\n   Suggestions:');
      data.suggestions.forEach(s => console.error(`   • ${s}`));
    }
  }
}

export function info(message, options = {}) {
  if (!options.quiet && !options.json) {
    console.log(`ℹ️  ${message}`);
  }
}

export function progress(message, options = {}) {
  if (!options.quiet && !options.json) {
    console.log(`⏳ ${message}`);
  }
}