// Lê ?page=1&limit=10 e coloca req.pagination = { page, limit, skip }
function pagination(req, res, next) {
  const MAX_LIMIT = 100;

  let page = parseInt(req.query.page, 10);
  let limit = parseInt(req.query.limit, 10);

  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1) limit = 10;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;

  req.pagination = {
    page,
    limit,
    skip: (page - 1) * limit,
  };

  next();
}

module.exports = pagination;