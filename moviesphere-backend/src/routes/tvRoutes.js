const express = require('express');
const router = express.Router();
const tc = require('../controllers/tvController');

router.get('/popular',      tc.getPopular);
router.get('/top-rated',    tc.getTopRated);
router.get('/airing-today', tc.getAiringToday);
router.get('/on-air',       tc.getOnAir);
router.get('/genres',       tc.getGenres);
router.get('/:id',          tc.getTVById);
router.get('/:id/trailer',  tc.getTVTrailer);

module.exports = router;
