function MessageService(MessageModel) {
  return {
    create,
    findBySession,
    existsForSession,
    markRead,
    findConversations,
  };

  function create(message) {
    return MessageModel.create(message);
  }

  function findBySession(session) {
    return MessageModel.find({ session })
      .sort({ createdAt: 1, _id: 1 })
      .populate("user", "username role")
      .lean();
  }

  function existsForSession(session) {
    return MessageModel.exists({ session });
  }

  // marca como lidas as mensagens escritas pelo outro lado
  function markRead(session, author) {
    return MessageModel.updateMany({ session, author, read: false }, { read: true });
  }

  // uma linha por sessão: última mensagem e quantas do visitante estão por ler
  async function findConversations({ limit, skip, page }) {
    const messages = await MessageModel.find({}, "session author text read createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    const conversations = new Map();

    for (const message of messages) {
      const key = String(message.session);

      // as mensagens vêm da mais recente para a mais antiga
      if (!conversations.has(key)) {
        conversations.set(key, {
          session: key,
          lastText: message.text,
          lastAuthor: message.author,
          lastAt: message.createdAt,
          unread: 0,
        });
      }

      if (message.author === "visitor" && !message.read) conversations.get(key).unread++;
    }

    const total = conversations.size;

    return {
      data: [...conversations.values()].slice(skip, skip + limit),
      pagination: { pageSize: limit, page, hasMore: skip + limit < total, total },
    };
  }
}

module.exports = MessageService;