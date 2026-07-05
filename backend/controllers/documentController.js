const asyncHandler = require('express-async-handler');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Stream a farmer's uploaded verification document (land/ID proof)
 *          to an authenticated admin. This exists because documents contain
 *          sensitive personal data and must NOT be served by a public static
 *          route - only an admin with a valid JWT can view them, and the
 *          file is fetched via an authenticated XHR request on the frontend
 *          (not a plain <a href>, which would have no Authorization header
 *          and would hit the SPA's catch-all route -> redirect to login).
 * @route   GET /api/admin/documents/:filename
 * @access  Private (admin)
 */
const getDocument = asyncHandler(async (req, res) => {
  const { filename } = req.params;

  // Prevent path traversal (e.g. ../../etc/passwd)
  const safeName = path.basename(filename);
  const filePath = path.join(__dirname, '..', 'uploads', safeName);

  if (!fs.existsSync(filePath)) {
    res.status(404);
    throw new Error('Document not found');
  }

  res.sendFile(filePath);
});

module.exports = { getDocument };
