import { Router } from 'express';

const router = Router();

// GET /api/jobs
// Proxies queries to Remotive's public jobs API: https://remotive.com/api/remote-jobs
router.get('/', async (req, res) => {
  try {
    const { search = 'developer', location = '', limit = '20' } = req.query;

    const params = new URLSearchParams();
    if (search && search.trim() !== '') {
      params.append('search', search.trim());
    }
    params.append('limit', limit);

    const targetUrl = `https://remotive.com/api/remote-jobs?${params.toString()}`;
    
    // Proxy request securely through backend
    const apiResponse = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'JobTrack-Application/1.0',
        Accept: 'application/json',
      },
    });

    if (!apiResponse.ok) {
      return res.status(apiResponse.status).json({
        message: 'External job listings service returned an error.',
      });
    }

    const data = await apiResponse.json();
    let jobs = data.jobs || [];

    // Filter by location if specified
    if (location && location.trim() !== '') {
      const locLower = location.toLowerCase().trim();
      jobs = jobs.filter((job) =>
        (job.candidate_required_location || '').toLowerCase().includes(locLower)
      );
    }

    // Standardize vacancy schema for frontend
    const sanitizedJobs = jobs.slice(0, parseInt(limit, 10) || 20).map((job) => ({
      id: String(job.id),
      title: job.title || 'Untitled Role',
      company: job.company_name || 'Confidential',
      location: job.candidate_required_location || 'Remote',
      type: job.job_type || 'Full-time',
      publicationDate: job.publication_date || new Date().toISOString(),
      url: job.url || '',
      salary: job.salary || '',
      category: job.category || 'General',
    }));

    return res.json({
      total: sanitizedJobs.length,
      jobs: sanitizedJobs,
    });
  } catch (error) {
    console.error('Job proxy error:', error);
    return res.status(502).json({
      message: 'Failed to fetch job vacancies from remote provider.',
      error: error.message,
    });
  }
});

export default router;
