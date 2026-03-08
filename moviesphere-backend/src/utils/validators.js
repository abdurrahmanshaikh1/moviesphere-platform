const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 50 characters',
    'any.required': 'Name is required',
  }),
  email: Joi.string().trim().email().lowercase().required().messages({
    'string.email': 'Please enter a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(8).max(72).required().messages({
    'string.min': 'Password must be at least 8 characters',
    'any.required': 'Password is required',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),
  password: Joi.string().required(),
});

const watchlistSchema = Joi.object({
  tmdbId: Joi.number().integer().positive().required(),
  mediaType: Joi.string().valid('movie', 'tv').required(),
  title: Joi.string().trim().max(255).required(),
  posterPath: Joi.string().allow(null, '').default(null),
  backdropPath: Joi.string().allow(null, '').default(null),
  releaseDate: Joi.string().allow(null, '').default(null),
  voteAverage: Joi.number().min(0).max(10).default(0),
  overview: Joi.string().allow(null, '').max(2000).default(null),
  genreIds: Joi.array().items(Joi.number()).default([]),
});

const favoriteSchema = watchlistSchema; // same shape

/**
 * Express middleware factory — validates req.body against a Joi schema.
 * Returns 422 with the first validation error if invalid.
 */
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: true, stripUnknown: true });
  if (error) {
    return res.status(422).json({
      success: false,
      message: error.details[0].message,
    });
  }
  req.body = value; // replace with sanitised value
  next();
};

module.exports = { registerSchema, loginSchema, watchlistSchema, favoriteSchema, validate };
