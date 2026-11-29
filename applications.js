import { Router } from 'express';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import authMiddleware from '../middleware/auth.js';

const router = Router();

// Protect all application routes with JWT middleware
router.use(authMiddleware);

// GET /api/applications
// Supports ?status=... and ?search=...
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = { user: req.userId };

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { company: searchRegex },
        { position: searchRegex },
        { location: searchRegex },
      ];
    }

    const applications = await Application.find(filter).sort({ createdAt: -1 });
    return res.json(applications);
  } catch (error) {
    console.error('Fetch applications error:', error);
    return res.status(500).json({ message: 'Failed to fetch applications.' });
  }
});

// GET /api/applications/:id
router.get('/:id', async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    return res.json(application);
  } catch (error) {
    console.error('Fetch single application error:', error);
    return res.status(500).json({ message: 'Failed to fetch application.' });
  }
});

// POST /api/applications
router.post('/', async (req, res) => {
  try {
    const { company, position, location, status, date, interview, notes, salary, jobUrl } = req.body;

    if (!company || !position) {
      return res.status(400).json({ message: 'Company and position are required.' });
    }

    if (status && !APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}` });
    }

    const application = await Application.create({
      user: req.userId,
      company: company.trim(),
      position: position.trim(),
      location: location ? location.trim() : '',
      status: status || 'Saved',
      date: date || '',
      interview: interview || 'Not Scheduled',
      notes: notes ? notes.trim() : '',
      salary: salary ? salary.trim() : '',
      jobUrl: jobUrl ? jobUrl.trim() : '',
    });

    return res.status(201).json(application);
  } catch (error) {
    console.error('Create application error:', error);
    return res.status(500).json({ message: 'Failed to create application.' });
  }
});

// PUT or PATCH /api/applications/:id (Full edit or partial update)
const handleUpdate = async (req, res) => {
  try {
    const { company, position, location, status, date, interview, notes, salary, jobUrl } = req.body;

    const updates = {};
    if (company !== undefined) updates.company = company.trim();
    if (position !== undefined) updates.position = position.trim();
    if (location !== undefined) updates.location = location.trim();
    if (date !== undefined) updates.date = date;
    if (interview !== undefined) updates.interview = interview;
    if (notes !== undefined) updates.notes = notes.trim();
    if (salary !== undefined) updates.salary = salary.trim();
    if (jobUrl !== undefined) updates.jobUrl = jobUrl.trim();

    if (status !== undefined) {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({ message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}` });
      }
      updates.status = status;
    }

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found or unauthorized.' });
    }

    return res.json(application);
  } catch (error) {
    console.error('Update application error:', error);
    return res.status(400).json({ message: 'Failed to update application.' });
  }
};

router.patch('/:id', handleUpdate);
router.put('/:id', handleUpdate);

// DELETE /api/applications/:id
router.delete('/:id', async (req, res) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found or unauthorized.' });
    }

    return res.json({ message: 'Application deleted successfully.', id: req.params.id });
  } catch (error) {
    console.error('Delete application error:', error);
    return res.status(400).json({ message: 'Failed to delete application.' });
  }
});

export default router;
