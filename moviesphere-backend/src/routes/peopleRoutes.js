const express = require('express');
const router = express.Router();
const pc = require('../controllers/peopleController');

router.get('/popular', pc.getPopularPeople);
router.get('/:id',     pc.getPersonById);

module.exports = router;
