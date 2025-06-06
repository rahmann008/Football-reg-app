const express = require('express');
const router = express.Router();
const Photo = require('../models/Photo');

// Upload a new photo
router.post('/', async (req, res) => {
  const photo = new Photo(req.body);
  try {
    await photo.save();
    res.status(201).send(photo);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all photos
router.get('/', async (req, res) => {
  try {
    const photos = await Photo.find({});
    res.status(200).send(photos);
  } catch (error) {
    res.status(500).send(error);
  }
});

module.exports = router;
