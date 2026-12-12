const express = require('express');
const { validateCreatePost, parsePostId } = require('./posts.validation');
const { HttpError } = require('../middlewares/httpError');

function createPostsRouter(postsRepository) {
  const router = express.Router();

  // GET /api/posts -> todos los posts
  router.get('/', async (req, res, next) => {
    try {
      res.json(await postsRepository.findAll());
    } catch (err) {
      next(err);
    }
  });

  // POST /api/posts -> retorna el post creado
  router.post('/', async (req, res, next) => {
    try {
      const data = validateCreatePost(req.body);
      const post = await postsRepository.create(data);
      res.status(201).json(post);
    } catch (err) {
      next(err);
    }
  });

  // DELETE /api/posts/:id -> retorna el post eliminado
  router.delete('/:id', async (req, res, next) => {
    try {
      const id = parsePostId(req.params.id);
      const post = await postsRepository.remove(id);
      if (!post) throw new HttpError(404, `No existe un post con id ${id}`);
      res.json(post);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createPostsRouter };
