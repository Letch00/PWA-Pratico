// Constrói o filtro e a ordenação a partir da query (?search=&room=&category=&published=&sort=)
const SORTS = { title: { title: 1 }, "-title": { title: -1 }, category: { category: 1, title: 1 }, recent: { _id: -1 } };

module.exports = function (query) {
  const filter = {};
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  const escape = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  if (text(query.search)) {
    const regex = { $regex: escape(text(query.search)), $options: "i" };
    filter.$or = [{ title: regex }, { description: regex }];
  }
  if (text(query.room)) filter.room = text(query.room);
  if (text(query.category)) filter.category = { $regex: escape(text(query.category)), $options: "i" };
  if (query.published === "true" || query.published === "false") filter.published = query.published === "true";

  return { filter, sort: SORTS[query.sort] || SORTS.title };
};
