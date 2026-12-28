function OrderService(OrderModel) {
  return {
    create,
    findAll,
    findBySession,
    find,
    update,
  };

  async function create(order) {
    const created = await OrderModel.create(order);

    return {
      message: "Order Created",
      order: created,
    };
  }

  async function findAll(pagination, filter = {}) {
    const { limit, skip, page } = pagination;

    const [orders, total] = await Promise.all([
      OrderModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      OrderModel.countDocuments(filter),
    ]);

    return {
      data: orders,
      pagination: {
        pageSize: limit,
        page,
        hasMore: skip + limit < total,
        total,
      },
    };
  }

  async function findBySession(session) {
    return OrderModel.find({ session })
      .sort({ createdAt: -1 })
      .lean();
  }

  async function find(id) {
    return OrderModel.findById(id).lean();
  }

  async function update(id, values) {
    return OrderModel.findByIdAndUpdate(
      id,
      values,
      { new: true, runValidators: true }
    );
  }
}

module.exports = OrderService;