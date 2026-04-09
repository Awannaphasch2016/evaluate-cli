import postgres from 'postgres';

let sql;

export function getDb() {
  if (!sql) {
    const url = process.env.SUPABASE_DATABASE_URL;
    if (!url) {
      console.warn('Warning: SUPABASE_DATABASE_URL not set. Database features disabled.');
      console.warn('To enable: doppler run --project blog --config dev -- evaluate blog <file>');
      return null;
    }
    sql = postgres(url, { ssl: 'require' });
  }
  return sql;
}

export async function closeDb() {
  if (sql) {
    await sql.end();
    sql = null;
  }
}

/**
 * Save evaluation results to database
 */
export async function saveEvaluation({
  contentId,
  traceId,
  evaluationType,
  score,
  metadata
}) {
  const db = getDb();
  if (!db) {
    console.warn('Database not configured - evaluation not saved');
    return null;
  }

  try {
    const [result] = await db`
      INSERT INTO evaluation_results (
        content_id,
        trace_id,
        evaluation_type,
        score,
        metadata,
        created_at
      ) VALUES (
        ${contentId || null},
        ${traceId},
        ${evaluationType},
        ${score},
        ${JSON.stringify(metadata)},
        NOW()
      )
      RETURNING id, created_at
    `;

    return result;
  } catch (error) {
    // Table might not exist yet
    if (error.code === '42P01') {
      console.warn('Evaluation tables not created yet. Run migration first.');
      console.warn('In blog CLI: cd /home/anak/dev/my-own-website && node bin/blog.mjs migrate --workflow');
    } else {
      console.warn(`Failed to save evaluation: ${error.message}`);
    }
    return null;
  }
}

/**
 * Get evaluations for a specific content ID
 */
export async function getContentEvaluations(contentId) {
  const db = getDb();
  if (!db) return [];

  try {
    const results = await db`
      SELECT
        id,
        trace_id,
        evaluation_type,
        score,
        metadata,
        created_at
      FROM evaluation_results
      WHERE content_id = ${contentId}
      ORDER BY created_at DESC
    `;

    return results;
  } catch (error) {
    console.warn(`Failed to fetch evaluations: ${error.message}`);
    return [];
  }
}

/**
 * Link evaluation to content by hash
 */
export async function linkEvaluationToContent(traceId, contentHash) {
  const db = getDb();
  if (!db) return null;

  try {
    // Find content by hash
    const [content] = await db`
      SELECT id
      FROM content
      WHERE content_hash = ${contentHash}
      LIMIT 1
    `;

    if (!content) {
      console.warn('No content found with matching hash');
      return null;
    }

    // Update evaluation with content_id
    const [result] = await db`
      UPDATE evaluation_results
      SET content_id = ${content.id}
      WHERE trace_id = ${traceId}
      RETURNING id
    `;

    return result;
  } catch (error) {
    console.warn(`Failed to link evaluation: ${error.message}`);
    return null;
  }
}